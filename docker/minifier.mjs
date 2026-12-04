// Minifie une copie du site pour l'image Docker (le code lisible reste dans src/)
//   JS et CSS : esbuild (retire commentaires et espaces ; les noms globaux partagés
//               entre fichiers ne sont pas renommés car on ne précise pas de "format")
//   JSON      : JSON.parse puis JSON.stringify (retire espaces et retours à la ligne)
//   HTML      : retire les commentaires et réduit les espaces
import { transformSync } from "esbuild";
import { readdirSync, readFileSync, writeFileSync, mkdirSync, copyFileSync, statSync } from "node:fs";
import { join, extname } from "node:path";

function parcourir(source, cible) {
    mkdirSync(cible, { recursive: true });
    for (const nom of readdirSync(source)) {
        const de = join(source, nom), vers = join(cible, nom);
        if (statSync(de).isDirectory()) { parcourir(de, vers); continue; }
        if (nom.startsWith("_")) continue;                       // pages de test éventuelles
        const texte = () => readFileSync(de, "utf8");
        switch (extname(nom)) {
            case ".js":
                writeFileSync(vers, transformSync(texte(), { loader: "js", minify: true, charset: "utf8" }).code);
                break;
            case ".css":
                writeFileSync(vers, transformSync(texte(), { loader: "css", minify: true, charset: "utf8" }).code);
                break;
            case ".json":
                writeFileSync(vers, JSON.stringify(JSON.parse(texte())));
                break;
            case ".html":
                writeFileSync(vers, texte().replace(/<!--[\s\S]*?-->/g, "").replace(/\s+/g, " ").trim());
                break;
            default:
                copyFileSync(de, vers);
        }
    }
}
parcourir("/src", "/site");
