document.getElementById("submit-button").addEventListener("click", function (event) {
    event.preventDefault()
    console.log(Math.floor(Math.random() * 101));
});

document.getElementById("drop-zone").addEventListener("drop", dropHandler);

document.getElementById("drop-zone").addEventListener("dragover", dragOverHandler);

function dropHandler(e) {
    console.log("files dropped");
    e.preventDefault();
    if (e.dataTransfer.items) {
        [...e.dataTransfer.items].forEach((item, i) => {
            if (item.kind === 'file') {
                const file = item.getAsFile();
                console.log(`... file[${i}].name = ${file.name}`);
            }
        });
    } else {
        [...e.dataTransfer.files].forEach((file, i) => {
            console.log(`... file[${i}].name = ${file.name}`);
        });
    }
}

const dropZone = document.getElementById("drop-zone");

function dragOverHandler(e) {
    console.log("File(s) in drop zone");
    e.preventDefault();
    dropZone.classList.add('is-dragover');
}

['dragleave', 'drop'].forEach(type =>
    dropZone.addEventListener(type, () =>
        dropZone.classList.remove('is-dragover')
    )
);