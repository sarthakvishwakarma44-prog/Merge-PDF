const fileInput = document.getElementById("pdfFiles");
const fileList = document.getElementById("fileList");
const message = document.getElementById("message");
const mergeButton = document.getElementById("mergeButton");
const downloadLink = document.getElementById("downloadLink");
const resetButton = document.getElementById("resetButton");
let pdfFiles = [];
let downloadUrl = null;
function showFiles() {
fileList.innerHTML = "";
for (let i = 0; i < pdfFiles.length; i++) {
const li = document.createElement("li");
const fileName = document.createElement("span");
fileName.textContent = pdfFiles[i].name;
const removeButton = document.createElement("button");
removeButton.textContent = "Remove";
removeButton.className = "removeButton";
removeButton.onclick = function() {
pdfFiles.splice(i, 1);
showFiles();
};
li.appendChild(fileName);
li.appendChild(removeButton);
fileList.appendChild(li);
}
if (pdfFiles.length === 0) {
message.textContent = "No files selected.";
} else {
message.textContent = pdfFiles.length + " PDF file(s) selected.";
}
mergeButton.disabled = pdfFiles.length < 2;
}
fileInput.addEventListener("change", function() {
for (let i = 0; i < fileInput.files.length; i++) {
const file = fileInput.files[i];
if (file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf")) {
pdfFiles.push(file);
} else {
message.textContent = file.name + " is not a PDF file.";
}
}
fileInput.value = "";
showFiles();
});
mergeButton.addEventListener("click", async function() {
if (pdfFiles.length < 2) {
message.textContent = "Please select at least two PDF files.";
return;
}
mergeButton.disabled = true;
message.textContent = "Merging your PDF files...";
try {
const mergedPdf = await PDFLib.PDFDocument.create();
for (let i = 0; i < pdfFiles.length; i++) {
const fileBytes = await pdfFiles[i].arrayBuffer();
const pdf = await PDFLib.PDFDocument.load(fileBytes);
const pages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
for (let j = 0; j < pages.length; j++) {
mergedPdf.addPage(pages[j]);
}
}
const mergedBytes = await mergedPdf.save();
const blob = new Blob([mergedBytes], { type: "application/pdf" });
if (downloadUrl !== null) {
URL.revokeObjectURL(downloadUrl);
}
downloadUrl = URL.createObjectURL(blob);
downloadLink.href = downloadUrl;
downloadLink.style.display = "inline-block";
message.textContent = "Your PDF files have been merged.";
} catch (error) {
message.textContent = "Could not merge the files. Check that the PDFs are not damaged or password protected.";
console.log(error);
} finally {
mergeButton.disabled = pdfFiles.length < 2;
}
});
resetButton.addEventListener("click", function() {
pdfFiles = [];
fileInput.value = "";
fileList.innerHTML = "";
downloadLink.style.display = "none";
downloadLink.removeAttribute("href");
if (downloadUrl !== null) {
URL.revokeObjectURL(downloadUrl);
downloadUrl = null;
}
message.textContent = "No files selected.";
mergeButton.disabled = true;
});
showFiles();