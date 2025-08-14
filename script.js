let selectedVolume = null;
let selectedRadius = null;
//let selectedEntry = null;
let selectedDichte = null;
let selectedList = null;
let data = null;
let tkw = null;
let container = null;
let manuell = null;

let manuellData = {};
let initSelectionIsDoneCounter = 0;

function initialSetup() {
  tkw = document.getElementById("table_tkw");
  container = document.getElementById("table_container");
  manuell = document.getElementById("table_manuell");
  data = document.getElementById("tank_data");

  document.getElementById("input_masse").addEventListener("keyup", function () {
    data.value = selectedList.value;

    setDichte();

    console.log(data.value);
  });

  document.getElementById("dichte").addEventListener("keyup", function () {
    selectedDichte = document.getElementById("dichte").value;
    updateDichte();
    console.log(data.value);
  });

  setVolume(true);
}

function setVolume(initial = false) {
  selectedVolume = document.querySelector(
    'input[name="select_volume"]:checked'
  ).value;
  displayVolumeChange();
  setList();
  if (!initial) {
    if (selectedVolume === "tkw" || selectedVolume === "container") {
      updateSelection();
    } else {
      capacityChange();
    }
  }
}

function setList() {
  selectedVolume = document.querySelector(
    'input[name="select_volume"]:checked'
  ).value;
  console.log(selectedVolume);
  if (selectedVolume === "tkw") {
    selectedList = document.getElementById("tkw_list");
  } else if (selectedVolume === "container") {
    selectedList = document.getElementById("container_list");
  } else {
  }
}

function setDichte() {
  const selectedDichtenSelector = document.querySelector(
    'input[name="select_dichte"]:checked'
  ).value;
  if (selectedDichtenSelector === "dichten-liste") {
    document.getElementById("dichten-liste-wrapper").style.display = "revert";
    document.getElementById("dichten-manuell-wrapper").style.display = "none";
    selectedDichte = document.getElementById("dichten_list").value;
  } else {
    document.getElementById("dichten-liste-wrapper").style.display = "none";
    document.getElementById("dichten-manuell-wrapper").style.display = "revert";
    selectedDichte = document.getElementById("dichte").value;
  }

  updateDichte();
}

function updateDichte() {
  const jsonData = JSON.parse(data.value);
  jsonData["Dichte in kg/m3"] = selectedDichte;
  data.value = JSON.stringify(jsonData);
}

function displayVolumeChange() {
  if (selectedVolume === "tkw") {
    tkw.style.display = "revert";
    container.style.display = "none";
    manuell.style.display = "none";
  } else if (selectedVolume === "container") {
    tkw.style.display = "none";
    container.style.display = "revert";
    manuell.style.display = "none";
  } else {
    tkw.style.display = "none";
    container.style.display = "none";
    manuell.style.display = "revert";
  }
}

function loadDataIntoList(listToFill, type, idName) {
  if (idName === undefined) {
    idName = type;

    if (type === "Dichten") {
      idName = "Produktname";
    }
  }

  const list = document.getElementById(listToFill);

  const csvURL = "daten/2024-02-15/" + type + "-Anonym.csv";
  let datum = csvURL.split("/")[1];
  datum = datum.split("-").reverse().join(".");
  document.getElementById("datum-der-daten").innerText = datum;

  readCSV(csvURL)
    .then((rows) => {
      // Sort rows by idName
      rows.sort((a, b) => {
        a[idName].localeCompare(b[idName]);
      });

      // Process the CSV data as needed
      for (let i = 0; i < rows.length; i++) {
        const option = document.createElement("option");
        option.text = rows[i][idName];
        if (rows[i][idName].includes("UCO")) {
          option.selected = true;
        }
        if (type === "Dichten") {
          option.value = rows[i]["Dichte in kg/m3"];
        } else {
          option.value = JSON.stringify(rows[i]);
        }

        list.add(option);
      }

      if (type === "Dichten") {
        const jsonData = JSON.parse(data.value);
        jsonData["Dichte in kg/m3"] = list.value;
        data.value = JSON.stringify(jsonData);

        console.log(data.value);
        selectedDichte = list.value;
      }

      initSelectionIsDoneCounter++;
      if (initSelectionIsDoneCounter === 3) {
        initSelection();
      }
    })
    .catch((error) => {
      console.error("Error reading CSV:", error);
    });

  list.addEventListener("change", function () {
    // Extract selected data saved as json string from list and put into data field
    if (type === "Dichten") {
      const jsonData = JSON.parse(data.value);
      jsonData["Dichte in kg/m3"] = list.value;
      data.value = JSON.stringify(jsonData);

      console.log(data.value);
      selectedDichte = list.value;
    } else {
      // data.value = list.value;
      const jsonData = JSON.parse(list.value);
      jsonData["Dichte in kg/m3"] = selectedDichte;
      data.value = JSON.stringify(jsonData);
    }
    dataChanged();
  });
}

// This function is called after all THREE lists have been filled.
function initSelection() {
  // Extract selected data saved as json string from list and put into data field
  if (selectedVolume != "manuell") {
    data.value = selectedList.value;
  }

  setDichte();
  dataChanged();
}

function updateSelection() {
  initSelection();
}

function capacityChange() {
  selectedRadius = document.querySelector(
    'input[name="tankradius"]:checked'
  ).value;

  const capacity = document.getElementById("capacity").value;

  manuellData = {
    id: "Manuelle Eingabe",
    kammern: [parseInt(capacity)],
    durchmesser: selectedRadius * 2,
    "Dichte in kg/m3": selectedDichte,
  };

  data.value = JSON.stringify(manuellData);
  dataChanged();
}

function setKammer() {
  const dataJSON = JSON.parse(data.value);

  const kammerGroessen = dataJSON["Ausführung"].split("/");
  // Convert each entry in kammerGroessen from i.e. 14,1 to 14100 as a number
  for (let i = 0; i < kammerGroessen.length; i++) {
    kammerGroessen[i] = parseInt(kammerGroessen[i].replace(",", ".") * 1000);
  }
  // Sum all entries in kammerGroessen and check if sum matches the given capacity of the all kammer
  const sum = kammerGroessen.reduce((a, b) => a + b, 0);
  const kammerGesamt = parseInt(
    dataJSON["Volumen gesamt"].replace(",", "").substring(0, 5)
  );
  if (sum != kammerGesamt) {
    console.error("ERROR! - Kapazität stimmt nicht überein");
  }

  let selectedKammerSize = 0;

  let selectedKammer = document.querySelector(
    'input[name="kammer-auswahl"]:checked'
  ).value;
  // only keep last char of selectedKammer
  selectedKammer = parseInt(selectedKammer.charAt(selectedKammer.length - 1));
  // choose kammerSize from kammerGroessen using selectedKammer as index
  selectedKammerSize = kammerGroessen[selectedKammer - 1];

  updateDataEntry("Ausgewählte Kammer Volumen", selectedKammerSize);
}

function updateDataEntry(keyToUpdate, valueToUpdate) {
  const dataJSON = JSON.parse(data.value);
  dataJSON[keyToUpdate] = valueToUpdate;
  data.value = JSON.stringify(dataJSON);

  console.log(data.value);
}

function dataChanged() {
  console.log(data.value);

  const dataJSON = JSON.parse(data.value);

  // Check if data has Kammern-Property
  if (dataJSON.hasOwnProperty("Kammern")) {
    const anzahlKammern = parseInt(dataJSON.Kammern);
    if (anzahlKammern != 1) {
      document.getElementById("kammer-row").style = "display: revert";

      // Remove all children from kammer-auswahl
      const kammerAuswahl = document.getElementById("kammer-auswahl");
      while (kammerAuswahl.firstChild) {
        kammerAuswahl.removeChild(kammerAuswahl.firstChild);
      }

      for (let i = 0; i < anzahlKammern; i++) {
        const radio = document.createElement("input");
        radio.type = "radio";
        radio.id = "kammer" + (i + 1);
        radio.name = "kammer-auswahl";
        radio.value = "kammer" + (i + 1);
        radio.onclick = setKammer;
        if (i === 0) {
          radio.checked = true;
        }

        const label = document.createElement("label");
        label.htmlFor = "kammer" + (i + 1);
        label.onclick = setKammer;
        label.innerText = "Kammer " + (i + 1);

        kammerAuswahl.appendChild(radio);
        kammerAuswahl.appendChild(label);
      }

      setKammer();
    } else {
      document.getElementById("kammer-row").style = "display: none";
    }
  }
}

// Function to fetch and parse CSV
async function readCSV(url) {
  const response = await fetch(url);
  const data = await response.text();
  const rows = parseCSV(data);
  return rows;
}

// Function to parse CSV
function parseCSV(csv) {
  let lines = csv.replace("\r", "");
  lines = csv.split("\n");
  let headers = lines[0].split(",");
  lines.shift();
  let rest = lines.join("\n");

  // Count elements using "
  let counter = 0;
  let quotationIsOpen = false;
  let line = "";
  let betweenLine = "";

  let containers = [];
  let containerElement = {};

  for (let i = 0; i < rest.length; i++) {
    if (!quotationIsOpen && rest[i] === '"') {
      quotationIsOpen = true;
      betweenLine = "";
    } else if (quotationIsOpen && rest[i] === '"') {
      line = line.replace("\r\n", " - ");
      containerElement[headers[counter]] = line;
      counter++;
      if (counter >= headers.length) {
        if (Object.keys(containerElement).length != 0) {
          containers.push(containerElement);
        }
        containerElement = {};
        counter = 0;
        betweenLine = "";
      }
      quotationIsOpen = false;
      line = "";
    } else if (!quotationIsOpen) {
      betweenLine += rest[i];
      if (betweenLine.includes(",,")) {
        counter++;
        if (counter >= headers.length) {
          if (Object.keys(containerElement).length != 0) {
            containers.push(containerElement);
          }
          containerElement = {};
          counter = 0;
          betweenLine = "";
        }
        line = "";
      }
      if (betweenLine.includes("\n")) {
        if (Object.keys(containerElement).length != 0) {
          containers.push(containerElement);
        }
        containerElement = {};
        counter = 0;
        betweenLine = "";
      }
    } else {
      line += rest[i];
    }
  }

  return containers;
}

/* --------- BELOW ONLY FUNCTIONS CALLED ONCE ON PAGELOAD --------- */

document.addEventListener("DOMContentLoaded", function () {
  initialSetup();

  loadDataIntoList("tkw_list", "Auflieger", "Pol. Kennzeichen");
  loadDataIntoList("container_list", "Container");
  loadDataIntoList("dichten_list", "Dichten");

  console.log(data.value);
});
