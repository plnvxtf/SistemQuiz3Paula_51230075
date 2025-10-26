function calculateMABAC() {
  // 1. Input Data
  const data = {
    A1: {
      C1: parseFloat(document.getElementById("A1C1").value),
      C2: parseFloat(document.getElementById("A1C2").value),
      C3: parseFloat(document.getElementById("A1C3").value),
      C4: parseFloat(document.getElementById("A1C4").value),
      C5: parseFloat(document.getElementById("A1C5").value),
    },
    A2: {
      C1: parseFloat(document.getElementById("A2C1").value),
      C2: parseFloat(document.getElementById("A2C2").value),
      C3: parseFloat(document.getElementById("A2C3").value),
      C4: parseFloat(document.getElementById("A2C4").value),
      C5: parseFloat(document.getElementById("A2C5").value),
    },
    A3: {
      C1: parseFloat(document.getElementById("A3C1").value),
      C2: parseFloat(document.getElementById("A3C2").value),
      C3: parseFloat(document.getElementById("A3C3").value),
      C4: parseFloat(document.getElementById("A3C4").value),
      C5: parseFloat(document.getElementById("A3C5").value),
    },
    A4: {
      C1: parseFloat(document.getElementById("A4C1").value),
      C2: parseFloat(document.getElementById("A4C2").value),
      C3: parseFloat(document.getElementById("A4C3").value),
      C4: parseFloat(document.getElementById("A4C4").value),
      C5: parseFloat(document.getElementById("A4C5").value),
    },
  };

  // 2. Bobot Kriteria
  const weights = {
    C1: parseFloat(document.getElementById("W1").value),
    C2: parseFloat(document.getElementById("W2").value),
    C3: parseFloat(document.getElementById("W3").value),
    C4: parseFloat(document.getElementById("W4").value),
    C5: parseFloat(document.getElementById("W5").value),
  };

  // 3. Normalisasi Matriks
  const normalizedData = normalizeMatrix(data);

  // 4. Matriks Tertimbang
  const weightedMatrix = calculateWeightedMatrix(normalizedData, weights);

  // 5. Matriks Area Perkiraan Perbatasan (G)
  const borderApproximationArea =
    calculateBorderApproximationArea(weightedMatrix);

  // 6. Jarak Alternatif dari Daerah Perkiraan Perbatasan (Q)
  const distances = calculateDistances(weightedMatrix, borderApproximationArea);

  // 7. Perangkingan Alternatif (S)
  const ranking = calculateRanking(distances);

  // Display Result
  document.getElementById("MABAC-A1").innerText = ranking.A1.toFixed(3);
  document.getElementById("MABAC-A2").innerText = ranking.A2.toFixed(3);
  document.getElementById("MABAC-A3").innerText = ranking.A3.toFixed(3);
  document.getElementById("MABAC-A4").innerText = ranking.A4.toFixed(3);

  // Determine Rank
  const sortedRanking = Object.entries(ranking).sort(([, a], [, b]) => b - a);

  document.getElementById("Rank-A1").innerText =
    sortedRanking.findIndex((item) => item[0] === "A1") + 1;
  document.getElementById("Rank-A2").innerText =
    sortedRanking.findIndex((item) => item[0] === "A2") + 1;
  document.getElementById("Rank-A3").innerText =
    sortedRanking.findIndex((item) => item[0] === "A3") + 1;
  document.getElementById("Rank-A4").innerText =
    sortedRanking.findIndex((item) => item[0] === "A4") + 1;
}

function normalizeMatrix(data) {
  const normalizedData = {};
  const criteria = ["C1", "C2", "C3", "C4", "C5"];
  const alternatives = ["A1", "A2", "A3", "A4"];

  // Find max and min for each criteria
  const maxValues = {};
  const minValues = {};

  criteria.forEach((criterion) => {
    maxValues[criterion] = Math.max(
      ...alternatives.map((alternative) => data[alternative][criterion])
    );
    minValues[criterion] = Math.min(
      ...alternatives.map((alternative) => data[alternative][criterion])
    );
  });

  alternatives.forEach((alternative) => {
    normalizedData[alternative] = {};
    criteria.forEach((criterion) => {
      if (criterion === "C1" || criterion === "C4") {
        // Cost criteria
        normalizedData[alternative][criterion] =
          (minValues[criterion] - data[alternative][criterion]) /
          (minValues[criterion] - maxValues[criterion]);
      } else {
        // Benefit criteria
        normalizedData[alternative][criterion] =
          (data[alternative][criterion] - minValues[criterion]) /
          (maxValues[criterion] - minValues[criterion]);
      }
    });
  });

  return normalizedData;
}

function calculateWeightedMatrix(normalizedData, weights) {
  const weightedMatrix = {};
  for (const alternative in normalizedData) {
    weightedMatrix[alternative] = {};
    for (const criterion in normalizedData[alternative]) {
      weightedMatrix[alternative][criterion] =
        weights[criterion] * normalizedData[alternative][criterion];
    }
  }
  return weightedMatrix;
}

function calculateBorderApproximationArea(weightedMatrix) {
  const borderApproximationArea = {};
  const criteria = ["C1", "C2", "C3", "C4", "C5"];
  let m = Object.keys(weightedMatrix).length;

  criteria.forEach((criterion) => {
    let sum = 0;
    for (const alternative in weightedMatrix) {
      sum += weightedMatrix[alternative][criterion];
    }
    borderApproximationArea[criterion] = sum / m;
  });
  return borderApproximationArea;
}

function calculateDistances(weightedMatrix, borderApproximationArea) {
  const distances = {};
  for (const alternative in weightedMatrix) {
    distances[alternative] = {};
    for (const criterion in weightedMatrix[alternative]) {
      distances[alternative][criterion] =
        weightedMatrix[alternative][criterion] -
        borderApproximationArea[criterion];
    }
  }
  return distances;
}

function calculateRanking(distances) {
  const ranking = {};
  for (const alternative in distances) {
    let sum = 0;
    for (const criterion in distances[alternative]) {
      sum += distances[alternative][criterion];
    }
    ranking[alternative] = sum;
  }
  return ranking;
}
