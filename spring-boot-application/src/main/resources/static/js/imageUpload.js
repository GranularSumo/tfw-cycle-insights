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

function dragLeaveHandler() {
    dropZone.classList.remove('is-dragover');
}

function dropHandler(e) {
    console.log("files dropped");
    e.preventDefault();
    dropZone.classList.remove('is-dragover');
    handleSubmit(e);
}


async function handleSubmit(e) {
    let fileList;

    if (e.dataTransfer) {
        fileList = e.dataTransfer.files;
    } else {
        fileList = e.target.files;
    }

    const file = validateFile(fileList);
    if (!file) return;

    console.log(`Sending ${file.name} to FastAPI for detection…`);

    const formData = new FormData();
    formData.append("image", file);
    formData.append("siteId", "CardiffStation");
    formData.append("sourceType", "image");

    try {
        const fastapiRes = await fetch("http://localhost:8000/detect", {
            method: "POST",
            body: formData,
        });

        if (!fastapiRes.ok) {
            const errorData = await fastapiRes.json();
            console.error("FastAPI error:", errorData);
            alert(errorData.detail || "FastAPI detection failed");
            return;
        }

        const { count, timestamp, siteId, sourceType } = await fastapiRes.json();
        await sendResultsToServer({count, timestamp, siteId, sourceType});

    } catch (err) {
        console.error("Error contacting FastAPI:", err);
        alert("Error contacting detection service");
    }
}

async function sendResultsToServer(result) {
    const headers = { "Content-Type": "application/json" };

    const res = await fetch("http://localhost:8080/api/upload", {
        method: "POST",
        headers,
        body: JSON.stringify(result)  // full JSON object
    });

    const data = await res.json();
    if (!res.ok) {
        alert("Failed to submit to server");
        console.error("Server error:", data);
        return;
    }

    console.log("Server confirmed:", data);
}
