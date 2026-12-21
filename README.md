<p align="center">
  <img src="docs/banniere.svg" alt="Focus — un clic : la vidéo prend tout l'onglet" width="100%">
</p>

<p align="center">
  <a href="https://github.com/sandeulo/Focus/releases/latest/download/Focus.zip"><img src="https://img.shields.io/badge/T%C3%A9l%C3%A9charger-Focus.zip-6366F1?style=for-the-badge&logo=googlechrome&logoColor=white" alt="Télécharger Focus"></a>
  <a href="#-installer-en-1-minute"><img src="https://img.shields.io/badge/Installer-en%201%20minute-312E81?style=for-the-badge" alt="Installer en 1 minute"></a>
</p>

<p align="center">
  <a href="https://github.com/sandeulo/Focus/releases/latest"><img src="https://img.shields.io/github/v/release/sandeulo/Focus?label=version&color=6366F1&style=flat-square" alt="Version"></a>
  <a href="https://github.com/sandeulo/Focus/releases"><img src="https://img.shields.io/github/downloads/sandeulo/Focus/total?label=t%C3%A9l%C3%A9chargements&color=818CF8&style=flat-square" alt="Téléchargements"></a>
  <img src="https://img.shields.io/badge/Chrome%20%7C%20Edge%20%7C%20Brave-compatible-60A5FA?style=flat-square&logo=googlechrome&logoColor=white" alt="Chrome, Edge, Brave">
  <img src="https://img.shields.io/badge/r%C3%A9glages-aucun-34D399?style=flat-square" alt="Aucun réglage">
  <img src="https://img.shields.io/badge/taille-~25%20Ko-FBBF24?style=flat-square" alt="~25 Ko">
  <img src="https://img.shields.io/badge/langue-fran%C3%A7ais-8B5CF6?style=flat-square" alt="Français">
</p>

<p align="center">
  <b>Un clic sur l'icône → la vidéo remplit tout l'onglet. Un autre clic → la page revient comme avant.</b><br>
  Pas de menu, pas d'options, pas de surcouche : juste la vidéo, en grand.
</p>

<p align="center">
  <sub>
    <a href="#-installer-en-1-minute">Installer</a> ·
    <a href="#-comment-ça-marche">Comment ça marche</a> ·
    <a href="#-testé-sur">Sites testés</a> ·
    <a href="#-questions-fréquentes">FAQ</a> ·
    <a href="https://github.com/sandeulo/Focus/releases">Versions</a>
  </sub>
</p>

<table>
  <tr>
    <td width="50%"><img src="docs/avant.jpg" alt="Une vidéo YouTube avant Focus"></td>
    <td width="50%"><img src="docs/apres.jpg" alt="La même vidéo avec Focus : elle prend tout l'onglet"></td>
  </tr>
  <tr>
    <td align="center"><sub>Avant : la vidéo au milieu de la page</sub></td>
    <td align="center"><sub>Après un clic : rien que la vidéo</sub></td>
  </tr>
</table>

## ✨ En un coup d'œil

| Tu veux… | Focus fait… |
|---|---|
| 📺 Une vidéo en grand sans passer en plein écran | Agrandir la vidéo à toute la taille de l'onglet |
| 🧹 Ne plus voir les commentaires, pubs et suggestions | Passer la vidéo au-dessus de tout le reste |
| 🖱️ Ne pas avoir la souris au milieu de l'image | Cacher le curseur après 2 secondes sans bouger |
| 🎛️ Garder les boutons du lecteur | Laisser les contrôles du site (lecture, son, sous-titres…) |
| ↩️ Revenir à la page normale | Tout remettre exactement comme avant, en un clic |
| 🪶 Une extension qui se fait oublier | Trois petits fichiers, aucun réglage, aucune page qui s'ouvre |

---

## ✨ Pourquoi Focus

<table>
  <tr>
    <td width="33%" valign="top">
      <h3>🎯 Un clic</h3>
      Clique sur l'icône, c'est tout. Un petit badge <b>ON</b> montre que c'est actif. Re-clique pour revenir.
    </td>
    <td width="33%" valign="top">
      <h3>🪟 Reste dans l'onglet</h3>
      Contrairement au plein écran, tu gardes ta barre des tâches, tes autres onglets et tes fenêtres à côté.
    </td>
    <td width="33%" valign="top">
      <h3>🔒 Discret</h3>
      Il ne lit aucune page tant que tu ne cliques pas. Aucune donnée collectée, rien n'est envoyé nulle part.
    </td>
  </tr>
</table>

---

## 🚀 Installer en 1 minute

1. **[Télécharge `Focus.zip`](https://github.com/sandeulo/Focus/releases/latest/download/Focus.zip)** et décompresse-le (clic droit → **Extraire tout**).
2. Ouvre **`chrome://extensions`** dans la barre d'adresse (ou `edge://extensions`, `brave://extensions`).
3. Active le **Mode développeur** en haut à droite.
4. Clique sur **Charger l'extension non empaquetée** et choisis le dossier **`Focus`**.
5. Clique sur la pièce de puzzle 🧩 à côté de la barre d'adresse et **épingle** Focus.

> [!TIP]
> Garde le dossier décompressé quelque part où il ne bougera pas (par exemple `Documents`) : Chrome le lit à chaque démarrage. Si tu le supprimes, l'extension disparaît.

---

## 🧩 Comment ça marche

1. Va sur une page avec une vidéo et clique sur l'icône **Focus**.
2. L'extension trouve **la vidéo principale** : celle qui joue, la plus grande, de préférence avec le son.
3. Elle la place dans la couche d'affichage la plus haute du navigateur (celle du plein écran) : la vidéo passe au-dessus de tout, quel que soit le site, sans toucher au reste de la page.
4. Re-clique sur l'icône : la page revient **exactement** comme avant.

| | Ce qu'il gère tout seul | |
|:-:|---|---|
| 🔄 | **Fenêtre redimensionnée** | La vidéo suit, même si le site déplace son lecteur |
| ⏭️ | **Vidéo suivante** | Si le site remplace la vidéo, Focus passe à la nouvelle |
| 🧱 | **Vidéos intégrées** | Un lecteur YouTube, Vimeo, Dailymotion… dans un article ou un cadre |
| 🍪 | **Bandeaux et pubs** | Les bandeaux cookies et les grands cadres de pub ne sont pas pris pour la vidéo |
| 🖱️ | **Curseur** | Il disparaît après 2 s sans bouger la souris et revient dès que tu la bouges |
| 🚪 | **Vidéo retirée** | Si la vidéo disparaît, la page revient à la normale et le badge s'éteint |

---

## ✅ Testé sur

| Site | Résultat |
|---|---|
| ▶️ **YouTube** | ✅ Plein onglet, contrôles visibles, suit le redimensionnement |
| 🎞️ **Vimeo** | ✅ |
| 🟣 **Twitch** | ✅ Directs |
| 🔵 **Dailymotion** | ✅ |
| 📁 **Fichiers vidéo** (`.mp4`, `.webm` ouverts directement) | ✅ |
| 📰 **Vidéos intégrées** dans un article ou un blog | ✅ |

> [!NOTE]
> Ça marche sur la plupart des sites qui utilisent une vraie vidéo HTML5. Un site qui dessine sa vidéo autrement (rare) peut ne pas être reconnu : dans ce cas le badge ne s'allume pas et rien ne change.

---

## ❓ Questions fréquentes

<details>
<summary><b>Quelle différence avec le bouton plein écran ?</b></summary>
<br>
Le plein écran prend tout le moniteur. Focus reste <b>dans l'onglet</b> : tu gardes la barre des tâches, tu peux changer d'onglet, mettre une autre fenêtre à côté, et le navigateur ne sort pas de sa fenêtre.
</details>

<details>
<summary><b>Rien ne se passe quand je clique</b></summary>
<br>
Les pages internes du navigateur (<code>chrome://</code>, le Chrome Web Store, les nouveaux onglets) ne permettent à aucune extension d'agir. Sur un site normal, vérifie que la vidéo est bien visible sur la page (pas encore cachée derrière un bandeau cookies).
</details>

<details>
<summary><b>Pourquoi il n'est pas sur le Chrome Web Store ?</b></summary>
<br>
C'est une petite extension perso : l'installer en mode développeur prend une minute et marche exactement pareil. Chrome peut parfois rappeler que des extensions en mode développeur sont actives : c'est normal.
</details>

<details>
<summary><b>Quelles autorisations demande-t-il ?</b></summary>
<br>
Seulement <code>activeTab</code> et <code>scripting</code> : il agit <b>uniquement sur l'onglet où tu cliques</b>, au moment où tu cliques. Il n'a accès à aucun autre site, ne lit pas ton historique et n'envoie rien sur Internet.
</details>

<details>
<summary><b>Comment mettre à jour ?</b></summary>
<br>
Télécharge le nouveau <code>Focus.zip</code>, remplace le contenu du dossier, puis clique sur la flèche <b>Recharger</b> de Focus dans <code>chrome://extensions</code>.
</details>

<details>
<summary><b>Un autre problème ou une idée ?</b></summary>
<br>
Tu peux <a href="https://github.com/sandeulo/Focus/issues">ouvrir un ticket ici</a> : donne l'adresse de la page, ce que tu attendais et ce qui s'est passé.
</details>

---

<p align="center">
  <a href="https://github.com/sandeulo/Focus/releases/latest/download/Focus.zip"><img src="https://img.shields.io/badge/T%C3%A9l%C3%A9charger%20la%20derni%C3%A8re%20version-6366F1?style=for-the-badge&logo=googlechrome&logoColor=white" alt="Télécharger la dernière version"></a>
  <br><br>
  <sub>Chrome · Edge · Brave · aucun réglage · <a href="https://github.com/sandeulo/Focus/releases">historique des versions</a> · <a href="https://github.com/sandeulo/Focus/issues">signaler un problème</a></sub>
</p>
