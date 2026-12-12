// Extensión "Compartir → km0": recibe el link o texto que el usuario comparte desde
// TikTok, YouTube, Instagram, Safari… y abre km0 en "Agregar" con ese texto ya pegado.
// No pide contraseñas ni lee nada más: solo lo que el usuario eligió compartir.
import UIKit
import UniformTypeIdentifiers

@objc(ShareViewController)
class ShareViewController: UIViewController {
    private var listo = false

    override func viewDidAppear(_ animated: Bool) {
        super.viewDidAppear(animated)
        guard !listo else { return }
        listo = true
        Task { await procesar() }
    }

    private func procesar() async {
        var partes: [String] = []
        let items = (extensionContext?.inputItems as? [NSExtensionItem]) ?? []
        for item in items {
            if let t = item.attributedContentText?.string, !t.isEmpty { partes.append(t) }
            for p in item.attachments ?? [] {
                if p.hasItemConformingToTypeIdentifier(UTType.url.identifier),
                   let u = try? await p.loadItem(forTypeIdentifier: UTType.url.identifier) as? URL {
                    partes.append(u.absoluteString)
                } else if p.hasItemConformingToTypeIdentifier(UTType.plainText.identifier),
                          let s = try? await p.loadItem(forTypeIdentifier: UTType.plainText.identifier) as? String {
                    partes.append(s)
                }
            }
        }
        // Sin duplicados (muchas apps mandan el mismo link como texto y como URL).
        var vistos = Set<String>()
        let texto = partes.map { $0.trimmingCharacters(in: .whitespacesAndNewlines) }
            .filter { !$0.isEmpty && vistos.insert($0).inserted }
            .joined(separator: " ")
        // Respaldo: si iOS no deja abrir km0, el texto queda copiado para pegarlo.
        UIPasteboard.general.string = texto
        var c = URLComponents()
        c.scheme = "km0"; c.host = "agregar"
        c.queryItems = [URLQueryItem(name: "texto", value: texto)]
        await MainActor.run {
            if let url = c.url { abrirApp(url) }
            extensionContext?.completeRequest(returningItems: nil)
        }
    }

    /// Las extensiones no pueden usar UIApplication.shared; se busca la app en la cadena de respuesta.
    private func abrirApp(_ url: URL) {
        var r: UIResponder? = self
        while let actual = r {
            if let app = actual as? UIApplication {
                // UIApplication.open no está permitido en extensiones al compilar; se invoca en tiempo de ejecución.
                let sel = NSSelectorFromString("openURL:options:completionHandler:")
                guard app.responds(to: sel) else { return }
                typealias Abrir = @convention(c) (AnyObject, Selector, NSURL, NSDictionary, (@convention(block) (Bool) -> Void)?) -> Void
                let f = unsafeBitCast(app.method(for: sel), to: Abrir.self)
                f(app, sel, url as NSURL, NSDictionary(), nil)
                return
            }
            r = actual.next
        }
    }
}
