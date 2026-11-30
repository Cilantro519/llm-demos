const rawCsvData = `jurisdiction,moore,cox,ellis,white,others,total
Allegany,7139,13859,364,499,22,21883
Anne Arundel,132005,90520,5106,4425,932,232988
Baltimore City,144773,15363,5699,5207,428,171470
Baltimore County,187096,102461,7133,6898,993,304581
Calvert,17408,20722,849,778,96,39853
Caroline,3427,7882,207,255,25,11796
Carroll,26386,44749,1648,1331,241,74355
Cecil,12706,21441,643,780,51,35621
Charles,50882,16324,1319,1559,131,70215
Dorchester,5139,7369,183,353,15,13059
Frederick,67111,44816,2513,1867,221,116528
Garrett,2539,8044,119,218,12,10932
Harford,46994,59315,2372,2241,290,111212
Harford,46994,59315,2372,2241,290,111212
Howard,99539,33909,3804,2286,422,139960
Kent,4158,4403,159,150,13,8883
Montgomery,311044,62211,7043,5245,911,386454
Prince George's,275478,20648,5877,5539,834,308376
Queen Anne's,8503,15291,481,407,59,24741
Saint Mary's,17412,22923,910,1075,68,42388
Somerset,2979,4351,87,178,6,7601
Talbot,8908,9106,266,238,49,18567
Washington,20779,27383,1010,1019,76,50267
Wicomico,16286,16400,642,848,54,34230
Worcester,9190,14566,392,467,30,24645`;

const candidates = [
  { key: "moore", label: "Moore" },
  { key: "cox", label: "Cox" },
  { key: "ellis", label: "Ellis" },
  { key: "white", label: "White" },
  { key: "others", label: "Others" }
];

function parseCSV(csv) {
  const lines = csv.trim().split("\n");
  const headers = lines[0].split(",");
  const seen = new Set();
  const rows = [];

  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(",");
    const jurisdiction = values[0].trim();
    if (seen.has(jurisdiction)) continue;
    seen.add(jurisdiction);

    const record = { jurisdiction };
    for (let j = 1; j < headers.length; j++) {
      record[headers[j].trim()] = Number(values[j].trim());
    }
    rows.push(record);
  }
  return rows;
}

function renderRows(tbody, counts, totalVotes) {
  tbody.innerHTML = "";
  candidates.forEach((candidate) => {
    const votes = counts[candidate.key];
    const pct = totalVotes > 0 ? ((votes / totalVotes) * 100).toFixed(2) : "0.00";

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><strong>${candidate.label}</strong></td>
      <td>${votes.toLocaleString()}</td>
      <td>
        <div class="bar-container">
          <div class="bar-bg">
            <div class="bar-fill" style="width: ${pct}%"></div>
          </div>
          <span class="pct-text">${pct}%</span>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  const countyData = parseCSV(rawCsvData);

  // Calculate statewide totals
  const statewideCounts = { moore: 0, cox: 0, ellis: 0, white: 0, others: 0 };
  let statewideTotal = 0;

  countyData.forEach((row) => {
    candidates.forEach((c) => {
      statewideCounts[c.key] += row[c.key];
    });
    statewideTotal += row.total;
  });

  document.getElementById("statewide-total-votes").textContent =
    `Total Votes Cast: ${statewideTotal.toLocaleString()}`;
  renderRows(document.getElementById("statewide-body"), statewideCounts, statewideTotal);

  // Populate dropdown
  const select = document.getElementById("county-select");
  countyData.forEach((row, index) => {
    const option = document.createElement("option");
    option.value = index;
    option.textContent = row.jurisdiction;
    select.appendChild(option);
  });

  function updateCountyView(index) {
    const selected = countyData[index];
    document.getElementById("county-total-votes").textContent =
      `Total Votes Cast in ${selected.jurisdiction}: ${selected.total.toLocaleString()}`;
    renderRows(document.getElementById("county-body"), selected, selected.total);
  }

  select.addEventListener("change", (e) => {
    updateCountyView(Number(e.target.value));
  });

  // Show first county by default
  updateCountyView(0);
});
