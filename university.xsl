<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
    <xsl:output method="html" encoding="UTF-8" indent="yes"/>
    
    <xsl:key name="inscriptions-by-student" match="Inscription" use="idEtudiant"/>

    <xsl:template match="/">
        <html lang="fr">
            <head>
                <meta charset="UTF-8"/>
                <title>Portail Académique Universitaire</title>
                <link rel="preconnect" href="https://fonts.googleapis.com"/>
                <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous"/>
                <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600&amp;display=swap" rel="stylesheet"/>
                <link rel="stylesheet" type="text/css" href="university.css"/>
            </head>
            <body>
                <div class="container">
                    <header>
                        <span class="brand-tag">Université Numérique Cheikh Hamidou KANE</span>
                        <h1>Espace Académique</h1>
                        <div class="meta-info">
                            <span class="badge-topic">Gestion des données XML</span>
                            <span class="badge-promo">Promo MICDA P8</span>
                        </div>
                    </header>

                    <div class="stats-simple">
                        <div class="stat-item">
                            <span class="stat-value"><xsl:value-of select="count(//Etudiant)"/></span>
                            <span class="stat-label">Étudiants</span>
                        </div>
                        <div class="stat-item">
                            <span class="stat-value" id="globalAverage">--</span>
                            <span class="stat-label">Moyenne Générale</span>
                        </div>
                        <div class="stat-item">
                            <span class="stat-value"><xsl:value-of select="count(//Module)"/></span>
                            <span class="stat-label">Modules</span>
                        </div>
                    </div>

                    <section id="students-section">
                        <h2>Étudiants</h2>
                        
                        <p class="search-label">Filtrer la liste des étudiants</p>
                        <div class="search-container">
                            <span class="search-icon">🔍</span>
                            <input type="text" id="studentsSearch" class="search-input" placeholder="Rechercher par nom, identifiant ou programme..." onkeyup="filterTable('studentsSearch', 'studentsTable')"/>
                        </div>

                        <table id="studentsTable">
                            <thead>
                                <tr>
                                    <th>Identifiant</th>
                                    <th>Nom Complet</th>
                                    <th>Programme</th>
                                    <th style="text-align: center;">Moyenne</th>
                                </tr>
                            </thead>
                            <tbody>
                                <xsl:for-each select="//Etudiant">
                                    <tr data-student-id="{@idEtudiant}">
                                        <td><span class="id-tag"><xsl:value-of select="@idEtudiant"/></span></td>
                                        <td><strong><xsl:value-of select="Nom"/></strong><xsl:text> </xsl:text><xsl:value-of select="Prenom"/></td>
                                        <td><span class="badge badge-pill"><xsl:value-of select="Programme"/></span></td>
                                        <td class="student-average" style="text-align: center; font-weight: 700;">--</td>
                                    </tr>
                                </xsl:for-each>
                            </tbody>
                        </table>
                        <div class="load-more-container">
                            <button class="load-more-btn" onclick="toggleTableRows('studentsTable', 5)">
                                <span>Voir plus</span> <i style="font-style: normal;">↓</i>
                            </button>
                        </div>
                    </section>

                    <section>
                        <h2>Enseignements</h2>
                        <table>
                            <thead>
                                <tr>
                                    <th>Code</th>
                                    <th>Module</th>
                                    <th>Enseignant</th>
                                    <th>Crédits</th>
                                </tr>
                            </thead>
                            <tbody>
                                <xsl:for-each select="//Module">
                                    <xsl:variable name="teacherId" select="idEnseignantResponsable"/>
                                    <tr>
                                        <td><code><xsl:value-of select="@codeModule"/></code></td>
                                        <td><xsl:value-of select="Intitule"/></td>
                                        <td><xsl:value-of select="//Enseignant[@idEnseignant=$teacherId]/Nom"/></td>
                                        <td><xsl:value-of select="Credits"/> ECTS</td>
                                    </tr>
                                </xsl:for-each>
                            </tbody>
                        </table>
                    </section>

                    <section id="exam-results-section">
                        <h2>Résultats d'Examen</h2>
                        
                        <p class="search-label">Recherche multicritères</p>
                        <div class="search-container">
                            <span class="search-icon">🔍</span>
                            <input type="text" id="resultsSearch" class="search-input" placeholder="Rechercher par étudiant, module ou note..." onkeyup="filterTable('resultsSearch', 'resultsTable')"/>
                        </div>

                        <table id="resultsTable">
                            <thead>
                                <tr>
                                    <th>Étudiant</th>
                                    <th>Modules</th>
                                    <th>Moyenne</th>
                                    <th style="text-align: right;">Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                <xsl:for-each select="//Etudiant[key('inscriptions-by-student', @idEtudiant)]">
                                    <xsl:variable name="studentId" select="@idEtudiant"/>
                                    <xsl:variable name="studentInscriptions" select="key('inscriptions-by-student', $studentId)"/>
                                    
                                    <tr class="student-main-row" onclick="toggleStudentDetails('{$studentId}')" style="cursor: pointer;">
                                        <td>
                                            <span class="id-tag" style="margin-right: 8px;"><xsl:value-of select="$studentId"/></span>
                                            <strong><xsl:value-of select="Nom"/></strong><xsl:text> </xsl:text><xsl:value-of select="Prenom"/>
                                        </td>
                                        <td>
                                            <span class="badge badge-pill">
                                                <xsl:value-of select="count($studentInscriptions)"/> module(s)
                                            </span>
                                        </td>
                                        <td class="student-grouped-average" data-student-avg-id="{$studentId}" style="font-weight: 700;">--</td>
                                        <td style="text-align: right;">
                                            <button class="view-details-btn">Voir détails</button>
                                        </td>
                                    </tr>
                                    <tr id="details-{$studentId}" class="details-row row-hidden">
                                        <td colspan="4" style="padding: 0; background: #fdfdfd;">
                                            <div class="inner-details" style="padding: 20px 40px; border-left: 4px solid var(--brand-primary);">
                                                <h4 style="margin-bottom: 15px; font-size: 14px; color: var(--text-muted);">Relevé de notes détaillé</h4>
                                                <table class="inner-table">
                                                    <thead>
                                                        <tr>
                                                            <th>Module</th>
                                                            <th>Note</th>
                                                            <th>Statut</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        <xsl:for-each select="$studentInscriptions">
                                                            <xsl:variable name="moduleCode" select="codeModule"/>
                                                            <tr data-student-ref="{$studentId}">
                                                                <td><xsl:value-of select="//Module[@codeModule=$moduleCode]/Intitule"/></td>
                                                                <td class="cell-grade"><strong><xsl:value-of select="Note"/></strong>/20</td>
                                                                <td>
                                                                    <xsl:choose>
                                                                        <xsl:when test="Note >= 10">
                                                                            <span class="badge badge-success">Validé</span>
                                                                        </xsl:when>
                                                                        <xsl:otherwise>
                                                                            <span class="badge badge-error">Ajourné</span>
                                                                        </xsl:otherwise>
                                                                    </xsl:choose>
                                                                </td>
                                                            </tr>
                                                        </xsl:for-each>
                                                    </tbody>
                                                </table>
                                            </div>
                                        </td>
                                    </tr>
                                </xsl:for-each>
                            </tbody>
                        </table>
                        <div class="load-more-container">
                            <button class="load-more-btn" onclick="toggleTableRows('resultsTable', 5)">
                                <span>Voir plus</span> <i style="font-style: normal;">↓</i>
                            </button>
                        </div>
                    </section>

                    <footer>
                        <p>UN-CHK • Système de Gestion Digitale Basé sur XML</p>
                    </footer>
                </div>

                <script src="university.js"></script>
            </body>
        </html>
    </xsl:template>
</xsl:stylesheet>
