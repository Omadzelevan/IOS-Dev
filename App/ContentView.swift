import KartliStrategy
import SwiftUI

struct ContentView: View {
    @State private var game = GameEngine()
    @State private var selectedUnitID: String?
    @State private var notice = ""

    private let columns = [GridItem(.flexible()), GridItem(.flexible())]

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 18) {
                VStack(alignment: .leading, spacing: 5) {
                    Text("ქართლი: სტრატეგია")
                        .font(.largeTitle.bold())
                    Text("შთაგონებულია შუა საუკუნეების საქართველოს ბრძოლებით")
                        .font(.subheadline)
                        .foregroundStyle(.secondary)
                }

                battleSummary
                battlefield
                controls
                unitLegend
                Text(notice.isEmpty ? game.state.message : notice)
                    .font(.callout.weight(.medium))
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .padding(12)
                    .background(.thinMaterial, in: RoundedRectangle(cornerRadius: 12))

                Text("ეს ისტორიული თემატიკის სტრატეგიული პროტოტიპია; ბრძოლა გამოგონილია.")
                    .font(.caption)
                    .foregroundStyle(.secondary)
            }
            .padding()
            .frame(maxWidth: 620)
            .frame(maxWidth: .infinity)
        }
        .background(Color(red: 0.94, green: 0.92, blue: 0.86).ignoresSafeArea())
        .preferredColorScheme(.light)
    }

    private var battleSummary: some View {
        HStack {
            Label("\(game.state.georgianUnits.count)", systemImage: "shield.fill")
                .foregroundStyle(Color(red: 0.2, green: 0.38, blue: 0.28))
            Spacer()
            Text(game.state.activeSide == .georgian ? "შენი სვლაა" : "მტრის სვლა")
                .font(.subheadline.bold())
            Spacer()
            Label("\(game.state.opponentUnits.count)", systemImage: "flag.fill")
                .foregroundStyle(Color(red: 0.58, green: 0.2, blue: 0.18))
        }
        .padding(.horizontal, 14)
        .padding(.vertical, 11)
        .background(.white.opacity(0.75), in: RoundedRectangle(cornerRadius: 12))
    }

    private var battlefield: some View {
        VStack(spacing: 5) {
            ForEach(0..<game.state.boardSize, id: \.self) { row in
                HStack(spacing: 5) {
                    ForEach(0..<game.state.boardSize, id: \.self) { column in
                        boardCell(at: BoardPosition(column: column, row: row))
                    }
                }
            }
        }
        .padding(8)
        .background(Color(red: 0.22, green: 0.29, blue: 0.23), in: RoundedRectangle(cornerRadius: 16))
        .accessibilityLabel("საბრძოლო ველი")
    }

    private var controls: some View {
        VStack(spacing: 10) {
            Button {
                game.endTurn()
                selectedUnitID = nil
                notice = ""
            } label: {
                Label("მოწინააღმდეგის სვლა", systemImage: "arrow.trianglehead.2.clockwise")
                    .font(.headline)
                    .frame(maxWidth: .infinity)
                    .padding(.vertical, 13)
            }
            .buttonStyle(.borderedProminent)
            .tint(Color(red: 0.2, green: 0.38, blue: 0.28))
            .disabled(game.state.activeSide != .georgian || game.state.outcome != .ongoing)

            Button {
                game = GameEngine()
                selectedUnitID = nil
                notice = ""
            } label: {
                Label("თავიდან დაწყება", systemImage: "arrow.counterclockwise")
                    .frame(maxWidth: .infinity)
            }
            .buttonStyle(.bordered)
        }
    }

    private var unitLegend: some View {
        LazyVGrid(columns: columns, alignment: .leading, spacing: 8) {
            legendItem(.commander)
            legendItem(.infantry)
            legendItem(.archer)
            legendItem(.cavalry)
        }
        .font(.caption)
        .foregroundStyle(.secondary)
    }

    private func legendItem(_ kind: UnitKind) -> some View {
        Label(kind.georgianName, systemImage: "circle.fill")
            .labelStyle(LegendLabelStyle(symbol: kind.symbol))
    }

    private func boardCell(at position: BoardPosition) -> some View {
        let unit = game.state.unit(at: position)
        let isSelected = unit?.id == selectedUnitID
        let baseColor = (position.column + position.row).isMultiple(of: 2)
            ? Color(red: 0.76, green: 0.69, blue: 0.51)
            : Color(red: 0.63, green: 0.58, blue: 0.43)

        return Button {
            handleTap(at: position)
        } label: {
            ZStack {
                RoundedRectangle(cornerRadius: 8)
                    .fill(baseColor)
                if let unit {
                    VStack(spacing: 1) {
                        Text(unit.kind.symbol)
                            .font(.system(size: 22, weight: .bold))
                        Text(String(repeating: "♥", count: max(0, unit.health)))
                            .font(.system(size: 7, weight: .bold))
                            .lineLimit(1)
                    }
                    .foregroundStyle(unit.side == .georgian ? Color.white : Color(red: 0.4, green: 0.08, blue: 0.07))
                    .frame(maxWidth: .infinity, maxHeight: .infinity)
                    .background(unit.side == .georgian
                                ? Color(red: 0.2, green: 0.38, blue: 0.28).opacity(0.7)
                                : Color(red: 0.72, green: 0.35, blue: 0.28).opacity(0.75),
                                in: RoundedRectangle(cornerRadius: 8))
                }
            }
            .aspectRatio(1, contentMode: .fit)
            .overlay {
                RoundedRectangle(cornerRadius: 8)
                    .stroke(isSelected ? Color.yellow : Color.clear, lineWidth: 3)
            }
        }
        .buttonStyle(.plain)
        .accessibilityLabel(accessibilityLabel(for: unit, at: position))
    }

    private func handleTap(at position: BoardPosition) {
        guard game.state.outcome == .ongoing, game.state.activeSide == .georgian else { return }
        let target = game.state.unit(at: position)

        guard let selectedUnitID else {
            if let target, target.side == .georgian, !game.state.hasActed(target.id) {
                self.selectedUnitID = target.id
                notice = "\(target.kind.georgianName) არჩეულია."
            } else {
                notice = "ჯერ ქართული რაზმი აირჩიე."
            }
            return
        }

        if let target, target.side == .georgian {
            if !game.state.hasActed(target.id) {
                self.selectedUnitID = target.id
                notice = "\(target.kind.georgianName) არჩეულია."
            } else {
                notice = "ეს რაზმი ამ სვლაში უკვე მოქმედებდა."
            }
            return
        }

        let succeeded: Bool
        if let target {
            succeeded = game.attack(unitID: selectedUnitID, targetID: target.id)
        } else {
            succeeded = game.move(unitID: selectedUnitID, to: position)
        }

        notice = succeeded ? game.state.message : "ეს მოქმედება შეუძლებელია — სცადე სხვა უჯრა."
        if succeeded {
            self.selectedUnitID = nil
        }
    }

    private func accessibilityLabel(for unit: BattleUnit?, at position: BoardPosition) -> String {
        guard let unit else {
            return "ცარიელი უჯრა, სვეტი \(position.column + 1), მწკრივი \(position.row + 1)"
        }
        return "\(unit.side.georgianName), \(unit.kind.georgianName), სიცოცხლე \(unit.health)"
    }
}

private struct LegendLabelStyle: LabelStyle {
    let symbol: String

    func makeBody(configuration: Configuration) -> some View {
        HStack(spacing: 6) {
            Text(symbol)
                .font(.headline)
                .foregroundStyle(Color(red: 0.2, green: 0.38, blue: 0.28))
            configuration.title
        }
    }
}
