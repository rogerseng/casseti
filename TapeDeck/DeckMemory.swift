import Foundation
import MusicKit

/// The tape that was in the deck, and where it had got to, kept on the
/// phone so the deck still holds it after the system has closed the app.
struct DeckMemory: Codable {
    enum Kind: String, Codable { case album, playlist, song, mixtape }

    /// Where on the tape the music was.
    struct Spot {
        var side: Int
        var track: Int
        var time: TimeInterval
    }

    var kind: Kind
    /// The album, playlist, song or mixtape itself, as Apple Music or the
    /// mixtape store encodes it.
    var item: Data
    var side: Int
    var track: Int
    var time: TimeInterval

    private static let key = "deckMemory"

    init?(tape: Tape, at spot: Spot) {
        let encoder = JSONEncoder()
        let encoded: (Kind, Data?)
        switch tape {
        case .album(let album): encoded = (.album, try? encoder.encode(album))
        case .playlist(let playlist): encoded = (.playlist, try? encoder.encode(playlist))
        case .song(let song): encoded = (.song, try? encoder.encode(song))
        case .mixtape(let mixtape): encoded = (.mixtape, try? encoder.encode(mixtape))
        @unknown default: return nil
        }
        guard let data = encoded.1 else { return nil }
        kind = encoded.0
        item = data
        side = spot.side
        track = spot.track
        time = spot.time
    }

    var spot: Spot { Spot(side: side, track: track, time: time) }

    var tape: Tape? {
        let decoder = JSONDecoder()
        switch kind {
        case .album: return (try? decoder.decode(Album.self, from: item)).map { .album($0) }
        case .playlist: return (try? decoder.decode(Playlist.self, from: item)).map { .playlist($0) }
        case .song: return (try? decoder.decode(Song.self, from: item)).map { .song($0) }
        case .mixtape: return (try? decoder.decode(Mixtape.self, from: item)).map { .mixtape($0) }
        }
    }

    static func load() -> DeckMemory? {
        guard let data = UserDefaults.standard.data(forKey: key) else { return nil }
        return try? JSONDecoder().decode(DeckMemory.self, from: data)
    }

    func save() {
        guard let data = try? JSONEncoder().encode(self) else { return }
        UserDefaults.standard.set(data, forKey: Self.key)
    }

    static func forget() {
        UserDefaults.standard.removeObject(forKey: key)
    }
}
