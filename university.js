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
    
    const tableRows = targetTable.getElementsByTagName('tr');
    const loadMoreButton = targetTable.closest('section').querySelector('.load-more-btn');
    
    if (tableRows.length - 1 <= visibleRowsLimit) {
        if (loadMoreButton) loadMoreButton.closest('.load-more-container').style.display = 'none';
        return;
    }

    const isCurrentlyExpanded = loadMoreButton && loadMoreButton.classList.contains('active');

    for (let i = 1; i < tableRows.length; i++) {
        if (i > visibleRowsLimit && !isCurrentlyExpanded) {
            tableRows[i].classList.add('row-hidden');
            tableRows[i].classList.remove('row-visible');
        } else {
            tableRows[i].classList.remove('row-hidden');
            if (i > visibleRowsLimit) tableRows[i].classList.add('row-visible');
        }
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
    const studentRows = document.querySelectorAll('#studentsTable tbody tr');
    studentRows.forEach(row => {
        const studentId = row.getAttribute('data-student-id');
        const averageCell = row.querySelector('.student-average');
        const grades = studentGradesMap[studentId];

        if (grades && grades.length > 0) {
            const sum = grades.reduce((a, b) => a + b, 0);
            const average = (sum / grades.length).toFixed(2);
            averageCell.textContent = average + "/20";
            
            // Couleur dynamique selon la moyenne
            if (average >= 16) averageCell.style.color = 'var(--status-success)';
            else if (average < 10) averageCell.style.color = 'var(--status-error)';
        } else {
            averageCell.textContent = "N/A";
        }
    });

    // 3. Mettre à jour la moyenne globale du portail
    const globalAvgContainer = document.getElementById('globalAverage');
    if (globalAvgContainer && countAllGrades > 0) {
        globalAvgContainer.textContent = (totalAllGrades / countAllGrades).toFixed(2);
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
