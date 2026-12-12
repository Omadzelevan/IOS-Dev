public enum BattleSide: String, CaseIterable, Sendable {
    case georgian
    case opponent

    public var georgianName: String {
        switch self {
        case .georgian: "ქართველები"
        case .opponent: "მოწინააღმდეგე"
        }
    }

}

public enum UnitKind: String, Sendable {
    case commander
    case infantry
    case archer
    case cavalry

    public var georgianName: String {
        switch self {
        case .commander: "მხედართმთავარი"
        case .infantry: "მეომარი"
        case .archer: "მშვილდოსანი"
        case .cavalry: "მხედარი"
        }
    }

    public var symbol: String {
        switch self {
        case .commander: "♛"
        case .infantry: "⚔"
        case .archer: "➶"
        case .cavalry: "♞"
        }
    }

    fileprivate var movement: Int {
        self == .cavalry ? 2 : 1
    }

    fileprivate var attackRange: Int {
        self == .archer ? 2 : 1
    }

    fileprivate var attackPower: Int {
        switch self {
        case .commander, .cavalry: 2
        case .infantry, .archer: 1
        }
    }

    fileprivate var maximumHealth: Int {
        self == .commander ? 3 : 2
    }
}

public struct BoardPosition: Hashable, Sendable {
    public let column: Int
    public let row: Int

    public init(column: Int, row: Int) {
        self.column = column
        self.row = row
    }

    fileprivate func distance(to other: BoardPosition) -> Int {
        abs(column - other.column) + abs(row - other.row)
    }
}

public struct BattleUnit: Identifiable, Equatable, Sendable {
    public let id: String
    public let side: BattleSide
    public let kind: UnitKind
    public var position: BoardPosition
    public var health: Int

    public var maximumHealth: Int { kind.maximumHealth }
}

public enum BattleOutcome: Equatable, Sendable {
    case ongoing
    case georgianVictory
    case opponentVictory
}

public struct BattleState: Sendable {
    public let boardSize: Int
    public fileprivate(set) var units: [BattleUnit]
    public fileprivate(set) var activeSide: BattleSide
    public fileprivate(set) var outcome: BattleOutcome
    public fileprivate(set) var message: String
    fileprivate var actedUnitIDs: Set<String>

    public var georgianUnits: [BattleUnit] {
        units.filter { $0.side == .georgian }
    }

    public var opponentUnits: [BattleUnit] {
        units.filter { $0.side == .opponent }
    }

    public func unit(at position: BoardPosition) -> BattleUnit? {
        units.first { $0.position == position }
    }

    public func hasActed(_ unitID: String) -> Bool {
        actedUnitIDs.contains(unitID)
    }

    fileprivate init() {
        boardSize = 6
        units = [
            BattleUnit(id: "georgian-commander", side: .georgian, kind: .commander,
                       position: BoardPosition(column: 2, row: 5), health: 3),
            BattleUnit(id: "georgian-infantry", side: .georgian, kind: .infantry,
                       position: BoardPosition(column: 1, row: 4), health: 2),
            BattleUnit(id: "georgian-archer", side: .georgian, kind: .archer,
                       position: BoardPosition(column: 3, row: 4), health: 2),
            BattleUnit(id: "opponent-commander", side: .opponent, kind: .commander,
                       position: BoardPosition(column: 3, row: 0), health: 3),
            BattleUnit(id: "opponent-infantry", side: .opponent, kind: .infantry,
                       position: BoardPosition(column: 2, row: 1), health: 2),
            BattleUnit(id: "opponent-cavalry", side: .opponent, kind: .cavalry,
                       position: BoardPosition(column: 4, row: 1), health: 2),
        ]
        activeSide = .georgian
        outcome = .ongoing
        message = "აირჩიე ქართული რაზმი და გადააადგილე ან შეუტიე."
        actedUnitIDs = []
    }

    init(units: [BattleUnit], activeSide: BattleSide, boardSize: Int = 6) {
        self.boardSize = boardSize
        self.units = units
        self.activeSide = activeSide
        outcome = .ongoing
        message = ""
        actedUnitIDs = []
    }
}

public struct GameEngine: Sendable {
    public private(set) var state = BattleState()

    public init() {}

    init(state: BattleState) {
        self.state = state
    }

    @discardableResult
    public mutating func move(unitID: String, to position: BoardPosition) -> Bool {
        guard state.outcome == .ongoing,
              let index = state.units.firstIndex(where: { $0.id == unitID }),
              state.units[index].side == state.activeSide,
              !state.actedUnitIDs.contains(unitID),
              isInsideBoard(position),
              state.unit(at: position) == nil,
              state.units[index].position.distance(to: position) <= state.units[index].kind.movement,
              state.units[index].position != position
        else {
            return false
        }

        state.units[index].position = position
        state.actedUnitIDs.insert(unitID)
        state.message = "\(state.units[index].kind.georgianName) ახალ პოზიციაზე გადავიდა."
        return true
    }

    @discardableResult
    public mutating func attack(unitID: String, targetID: String) -> Bool {
        guard state.outcome == .ongoing,
              let attackerIndex = state.units.firstIndex(where: { $0.id == unitID }),
              let targetIndex = state.units.firstIndex(where: { $0.id == targetID }),
              state.units[attackerIndex].side == state.activeSide,
              state.units[targetIndex].side != state.activeSide,
              !state.actedUnitIDs.contains(unitID),
              state.units[attackerIndex].position.distance(to: state.units[targetIndex].position)
                <= state.units[attackerIndex].kind.attackRange
        else {
            return false
        }

        let targetName = state.units[targetIndex].kind.georgianName
        state.units[targetIndex].health -= state.units[attackerIndex].kind.attackPower
        state.actedUnitIDs.insert(unitID)

        if state.units[targetIndex].health <= 0 {
            state.units.remove(at: targetIndex)
            state.message = "\(targetName) დამარცხდა."
        } else {
            state.message = "\(targetName) დაზიანდა."
        }

        updateOutcome()
        return true
    }

    public mutating func endTurn() {
        guard state.outcome == .ongoing, state.activeSide == .georgian else { return }

        state.activeSide = .opponent
        state.actedUnitIDs = []
        state.message = "მოწინააღმდეგე მოქმედებს..."
        let opponents = state.opponentUnits.map(\.id)

        for unitID in opponents where state.outcome == .ongoing {
            guard let unit = state.units.first(where: { $0.id == unitID }),
                  let target = nearestGeorgian(to: unit)
            else {
                continue
            }

            if unit.position.distance(to: target.position) <= unit.kind.attackRange {
                _ = attack(unitID: unitID, targetID: target.id)
            } else if let destination = bestStep(for: unit, toward: target) {
                _ = move(unitID: unitID, to: destination)
            }
        }

        guard state.outcome == .ongoing else { return }
        state.activeSide = .georgian
        state.actedUnitIDs = []
        state.message = "შენი სვლაა. აირჩიე შემდეგი მოქმედება."
    }

    private func isInsideBoard(_ position: BoardPosition) -> Bool {
        (0..<state.boardSize).contains(position.column)
            && (0..<state.boardSize).contains(position.row)
    }

    private func nearestGeorgian(to unit: BattleUnit) -> BattleUnit? {
        state.georgianUnits.min {
            unit.position.distance(to: $0.position) < unit.position.distance(to: $1.position)
        }
    }

    private func bestStep(for unit: BattleUnit, toward target: BattleUnit) -> BoardPosition? {
        let availablePositions = (0..<state.boardSize).flatMap { row in
            (0..<state.boardSize).compactMap { column -> BoardPosition? in
                let position = BoardPosition(column: column, row: row)
                guard position != unit.position,
                      state.unit(at: position) == nil,
                      unit.position.distance(to: position) <= unit.kind.movement
                else {
                    return nil
                }
                return position
            }
        }

        return availablePositions.min {
            let firstDistance = $0.distance(to: target.position)
            let secondDistance = $1.distance(to: target.position)
            if firstDistance == secondDistance {
                return $0.row == $1.row ? $0.column < $1.column : $0.row < $1.row
            }
            return firstDistance < secondDistance
        }
    }

    private mutating func updateOutcome() {
        if state.georgianUnits.isEmpty {
            state.outcome = .opponentVictory
            state.message = "მარცხი — სცადე სხვა სტრატეგია."
        } else if state.opponentUnits.isEmpty {
            state.outcome = .georgianVictory
            state.message = "გამარჯვება! ქართული მხარე იმარჯვებს."
        }
    }
}
