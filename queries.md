# Projet XML - Requêtes et Analyse  

Ce document regroupe les différentes requêtes XPath et XQuery utilisées pour interroger la base de données de l'université.

# Requêtes XPath

| Ce qu'on cherche | Expression XPath |
| :--- | :--- |
| Tous les étudiants en MICDA | `//Etudiant[Programme='MICDA']` |
| Récupérer les noms des étudiants | `//Etudiant/Nom/text()` |
| Modules de plus de 5 crédits | `//Module[Credits > 5]` |
| Note de l'étudiant S001 en XML | `//Inscription[idEtudiant='S001' and codeModule='CS101']/Note` |
| Étudiants avec une note > 15 | `//Etudiant[@idEtudiant = //Inscription[Note > 15]/idEtudiant]` |

## 2. Requêtes XQuery

### Bulletin de notes par étudiant
```xquery
for $e in doc("university.xml")//Etudiant
let $notes := doc("university.xml")//Inscription[idEtudiant = $e/@idEtudiant]/Note
return
  <Rapport id="{$e/@idEtudiant}">
    <Etudiant>{concat($e/Prenom, " ", $e/Nom)}</Etudiant>
    <Moyenne>{avg($notes)}</Moyenne>
  </Rapport>
```

### Modules classés par département
```xquery
for $dep in distinct-values(doc("university.xml")//Departement)
return
  <Departement nom="{$dep}">
    {
      for $m in doc("university.xml")//Module
      let $ens := doc("university.xml")//Enseignant[@idEnseignant = $m/idEnseignantResponsable]
      where $ens/Departement = $dep
      return <Cours>{$m/Intitule/text()}</Cours>
    }
  </Departement>
```

## 3. Notes sur la structure
- **Validation** : Le fichier `university.xml` est lié au schéma `university.xsd` pour le contrôle des données.
- **Affichage** : La transformation se fait via `university.xsl` pour générer l'interface de gestion.
- **Mots-clés** : Les balises principales à retenir pour l'examen sont `Module`, `Etudiant` et `Inscription`.
