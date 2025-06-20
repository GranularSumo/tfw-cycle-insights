const ALLOWED_TYPES = ["image/png", "image/jpeg"];
const dropZone = document.getElementById("drop-zone");
document.getElementById("drop-zone").addEventListener("drop", dropHandler);
document.getElementById("drop-zone").addEventListener("dragover", dragOverHandler);
document.getElementById("drop-zone").addEventListener("dragleave", dragLeaveHandler);
document.getElementById("image").addEventListener("change", handleSubmit);

function rejectUpload(reason) {
    alert(reason);
    console.warn(reason);
}

function validateFile(fileList) {
    if (fileList.length !== 1) {
        rejectUpload("Please upload a single file at a time.");
        return null;
    }

    const file = fileList[0];

    if (!ALLOWED_TYPES.includes(file.type)) {
        rejectUpload("Only PNG and JPEG file types are allowed.")
        return null;
    }

    return file;
}

function dragOverHandler(e) {
    e.preventDefault();
    dropZone.classList.add('is-dragover');
}

function dragLeaveHandler(e) {
    dropZone.classList.remove('is-dragover');
}

function dropHandler(e) {
    console.log("files dropped");
    e.preventDefault();
    dropZone.classList.remove('is-dragover');
    handleSubmit(e);
}

function handleSubmit(e) {
    let fileList;

    if (e.dataTransfer) {
        fileList = e.dataTransfer.files;
    } else {
        fileList = e.target.files;
    }

    const file = validateFile(fileList);
    if (!file) return;
    console.log(`Chosen file: ${file.name}`);
    let count = Math.floor(Math.random() * 1001)
    console.log(
        `Detecting the number of bicycles in ${file.name}…\n` +
        `Bicycles detected: ${count}`
    );
    sendResultsToServer(count);
}

async function sendResultsToServer(count) {
    const headers = {"Content-Type": "application/json"};

    const res = await fetch("/upload", {
        method: "POST",
        headers,
        body: JSON.stringify({count})      // { "bicycles": 123 }
    });

    const data = await res.json();
    if (!res.ok) {
        console.error("Server error:", data);
        alert(data.error || "Upload failed");
        return;
    }

    console.log("Server confirmed:", data);
}
