function filterTable(searchInputId, targetTableId) {
    const searchInput = document.getElementById(searchInputId);
    const filterValue = searchInput.value.toLowerCase();
    const targetTable = document.getElementById(targetTableId);
    const tableRows = targetTable.getElementsByTagName('tr');
    const loadMoreContainer = targetTable.closest('section').querySelector('.load-more-container');

    if (filterValue !== "") {
        if (loadMoreContainer) loadMoreContainer.style.display = 'none';
        
        for (let i = 1; i < tableRows.length; i++) {
            let isMatchFound = false;
            const tableCells = tableRows[i].getElementsByTagName('td');
            
            for (let j = 0; j < tableCells.length; j++) {
                if (tableCells[j]) {
                    const cellContent = tableCells[j].textContent || tableCells[j].innerText;
                    if (cellContent.toLowerCase().indexOf(filterValue) > -1) {
                        isMatchFound = true;
                        break;
                    }
                }
            }
            
            tableRows[i].style.display = isMatchFound ? "" : "none";
            tableRows[i].classList.remove('row-hidden');
        }
    } else {
        if (loadMoreContainer) loadMoreContainer.style.display = 'block';
        initTableFolding(targetTableId, 5);
    }
}

function initTableFolding(tableId, visibleRowsLimit) {
    const targetTable = document.getElementById(tableId);
    if (!targetTable) return;
    
    // Pour la table des résultats, on ne compte que les lignes principales
    const isResultsTable = tableId === 'resultsTable';
    const selector = isResultsTable ? '#resultsTable > tbody > tr.student-main-row' : `#${tableId} > tbody > tr`;
    const rowsToFold = document.querySelectorAll(selector);
    
    const loadMoreButton = targetTable.closest('section').querySelector('.load-more-btn');
    if (!loadMoreButton) return;
    
    if (rowsToFold.length <= visibleRowsLimit) {
        loadMoreButton.closest('.load-more-container').style.display = 'none';
        return;
    } else {
        loadMoreButton.closest('.load-more-container').style.display = 'block';
    }

    const isCurrentlyExpanded = loadMoreButton.classList.contains('active');

    rowsToFold.forEach((row, index) => {
        const isPastLimit = (index + 1) > visibleRowsLimit;
        
        if (isPastLimit && !isCurrentlyExpanded) {
            row.classList.add('row-hidden');
            row.classList.remove('row-visible');
            // Si c'est une ligne principale, on cache aussi ses détails
            if (isResultsTable) {
                const nextRow = row.nextElementSibling;
                if (nextRow && nextRow.classList.contains('details-row')) {
                    nextRow.classList.add('row-hidden');
                }
            }
        } else {
            row.classList.remove('row-hidden');
            if (isPastLimit) row.classList.add('row-visible');
        }
    });
}

function toggleStudentDetails(studentId) {
    const detailsRow = document.getElementById(`details-${studentId}`);
    const mainRow = detailsRow.previousElementSibling;
    const btn = mainRow.querySelector('.view-details-btn');
    
    const isHidden = detailsRow.classList.contains('row-hidden');
    
    if (isHidden) {
        detailsRow.classList.remove('row-hidden');
        detailsRow.classList.add('row-visible');
        btn.textContent = 'Masquer';
        mainRow.style.background = '#fefeff';
        mainRow.style.borderColor = 'var(--brand-primary)';
    } else {
        detailsRow.classList.add('row-hidden');
        detailsRow.classList.remove('row-visible');
        btn.textContent = 'Voir détails';
        mainRow.style.background = '';
        mainRow.style.borderColor = '';
    }
}

function toggleTableRows(tableId, visibleRowsLimit) {
    const targetTable = document.getElementById(tableId);
    const loadMoreButton = targetTable.closest('section').querySelector('.load-more-btn');
    const isNowExpanded = loadMoreButton.classList.toggle('active');
    
    if (isNowExpanded) {
        loadMoreButton.innerHTML = '<span>Afficher moins</span> <i style="font-style: normal;">↑</i>';
    } else {
        loadMoreButton.innerHTML = '<span>Voir plus</span> <i style="font-style: normal;">↓</i>';
        targetTable.closest('section').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    initTableFolding(tableId, visibleRowsLimit);
}

/**
 * Calcul dynamique des moyennes et statistiques académiques
 * Remplace la logique XQuery par du traitement JS performant
 */
function calculateAcademicStats() {
    const resultsRows = document.querySelectorAll('#resultsTable tbody tr');
    const studentGradesMap = {};
    let totalAllGrades = 0;
    let countAllGrades = 0;

    // 1. Collecter toutes les notes par étudiant
    resultsRows.forEach(row => {
        const studentId = row.getAttribute('data-student-ref');
        const gradeCell = row.querySelector('.cell-grade strong');
        if (gradeCell) {
            const gradeValue = parseFloat(gradeCell.textContent);
            if (!isNaN(gradeValue)) {
                if (!studentGradesMap[studentId]) studentGradesMap[studentId] = [];
                studentGradesMap[studentId].push(gradeValue);
                totalAllGrades += gradeValue;
                countAllGrades++;
            }
        }
    });

    // 2. Calculer et afficher la moyenne pour chaque étudiant
    // On met à jour deux endroits : la table des étudiants et la table des résultats groupés
    const studentGradesEntries = Object.entries(studentGradesMap);
    
    // Mise à jour de la table des étudiants (liste principale)
    const studentRows = document.querySelectorAll('#studentsTable tbody tr');
    studentRows.forEach(row => {
        const studentId = row.getAttribute('data-student-id');
        const averageCell = row.querySelector('.student-average');
        const grades = studentGradesMap[studentId];
        updateAverageCell(averageCell, grades);
    });

    // Mise à jour de la table des résultats (groupée)
    const groupedAvgCells = document.querySelectorAll('.student-grouped-average');
    groupedAvgCells.forEach(cell => {
        const studentId = cell.getAttribute('data-student-avg-id');
        const grades = studentGradesMap[studentId];
        updateAverageCell(cell, grades);
    });

    // 3. Mettre à jour la moyenne globale du portail
    const globalAvgContainer = document.getElementById('globalAverage');
    if (globalAvgContainer && countAllGrades > 0) {
        globalAvgContainer.textContent = (totalAllGrades / countAllGrades).toFixed(2);
    }
}

function updateAverageCell(cell, grades) {
    if (!cell) return;
    
    if (grades && grades.length > 0) {
        const sum = grades.reduce((a, b) => a + b, 0);
        const average = (sum / grades.length).toFixed(2);
        cell.textContent = average + "/20";
        
        // Couleur dynamique selon la moyenne
        if (average >= 16) cell.style.color = 'var(--status-success)';
        else if (average < 10) cell.style.color = 'var(--status-error)';
        else cell.style.color = 'var(--text-main)';
    } else {
        cell.textContent = "N/A";
    }
}

document.addEventListener('DOMContentLoaded', () => {
    // Standard initialization
    const DEFAULT_ROW_LIMIT = 5;
    initTableFolding('studentsTable', DEFAULT_ROW_LIMIT);
    initTableFolding('resultsTable', DEFAULT_ROW_LIMIT);

    // Calcul des statistiques
    calculateAcademicStats();
});
