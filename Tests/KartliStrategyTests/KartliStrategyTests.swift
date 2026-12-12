import Testing
@testable import KartliStrategy

@Test func unitsCannotMoveOutOfRangeOrOntoAnotherUnit() {
    var game = GameEngine()
    let start = BoardPosition(column: 1, row: 4)

    let tooFar = game.move(unitID: "georgian-infantry", to: BoardPosition(column: 1, row: 2))
    let occupied = game.move(unitID: "georgian-infantry", to: BoardPosition(column: 2, row: 5))

    #expect(!tooFar)
    #expect(!occupied)
    #expect(game.state.unit(at: start)?.id == "georgian-infantry")
}

@Test func aUnitCanOnlyActOncePerTurn() {
    var game = GameEngine()
    let destination = BoardPosition(column: 1, row: 3)

    let moved = game.move(unitID: "georgian-infantry", to: destination)
    let movedAgain = game.move(unitID: "georgian-infantry", to: BoardPosition(column: 0, row: 3))

    #expect(moved)
    #expect(!movedAgain)
}

@Test func archerCanAttackAtRangeAndWinByDefeatingLastEnemy() {
    var game = GameEngine(state: BattleState(
        units: [
            BattleUnit(id: "georgian-archer", side: .georgian, kind: .archer,
                       position: BoardPosition(column: 0, row: 0), health: 2),
            BattleUnit(id: "opponent-commander", side: .opponent, kind: .commander,
                       position: BoardPosition(column: 0, row: 2), health: 1),
        ],
        activeSide: .georgian
    ))

    let attackSucceeded = game.attack(unitID: "georgian-archer", targetID: "opponent-commander")

    #expect(attackSucceeded)
    #expect(game.state.outcome == .georgianVictory)
}

@Test func endingTurnLetsOpponentActAndReturnsTurnToPlayer() {
    var game = GameEngine()
    game.endTurn()

    #expect(game.state.activeSide == .georgian)
    #expect(game.state.message == "შენი სვლაა. აირჩიე შემდეგი მოქმედება.")
    #expect(game.state.opponentUnits.contains { $0.position != BoardPosition(column: 2, row: 1) })
}
