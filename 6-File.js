document.addEventListener("DOMContentLoaded", () => {
    const textInput = document.getElementById("textInput"),
        outputText = document.getElementById("outputText"),
        toLanguage = document.querySelector(".to-language"),
        translateBtn = document.getElementById("translateBtn"),
        copyBtn = document.getElementById("copyBtn"),
        fileInput = document.getElementById('fileInput');

    fileInput.addEventListener('change', handleFileUpload);

    async function handleFileUpload(event) {
        const file = event.target.files[0];
        if (!file) return;

        const fileType = file.type;
        textInput.value = "Extracting text, please wait...";

        if (fileType === 'application/pdf') {
            await extractPDF(file);
        } else if (fileType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
            extractDOCX(file);
        } else if (file.name.endsWith('.pptx')) {
            await extractPPT(file); // ✅ Corrected: actually call the extractPPT function
        } else if (fileType.startsWith('image/')) {
            extractImageTextWithOCRSpace(file);
        } else {
            alert("Unsupported file type. Supports: PDF, DOCX, PPTX, Image");
            textInput.value = "";
        }
    }

    async function extractPDF(file) {
        const fileReader = new FileReader();
        fileReader.onload = async function () {
            const typedarray = new Uint8Array(this.result);
            try {
                const pdf = await pdfjsLib.getDocument({ data: typedarray }).promise;
                let text = '';

                for (let i = 1; i <= pdf.numPages; i++) {
                    const page = await pdf.getPage(i);
                    const content = await page.getTextContent();

                    if (!content.items.length) {
                        await extractPDFWithOCR(file);
                        return;
                    }

                    const pageText = content.items.map(item => item.str).join(' ');
                    text += `----- Page ${i} -----\n${pageText.trim()}\n\n`;
                }

                textInput.value = text.trim();
            } catch (error) {
                console.error(error);
                textInput.value = "Error reading PDF: " + error;
            }
        };
        fileReader.readAsArrayBuffer(file);
    }

    async function extractDOCX(file) {
        const reader = new FileReader();
        reader.onload = function (event) {
            const arrayBuffer = event.target.result;
            mammoth.extractRawText({ arrayBuffer: arrayBuffer })
                .then(result => textInput.value = result.value.trim())
                .catch(err => textInput.value = "Error reading DOCX: " + err);
        };
        reader.readAsArrayBuffer(file);
    }

    async function extractImageTextWithOCRSpace(file) {
        const formData = new FormData();
        formData.append("apikey", "K86156965988957"); // Replace with your OCR.Space API key
        formData.append("language", "eng");
        formData.append("isOverlayRequired", "false");
        formData.append("file", file);

        try {
            const response = await fetch("https://api.ocr.space/parse/image", {
                method: "POST",
                body: formData
            });
            const result = await response.json();
            const text = result.ParsedResults[0]?.ParsedText || "No text found.";
            textInput.value = text.trim();
        } catch (error) {
            textInput.value = "Error with OCR Space API: " + error;
        }
    }

    async function extractPDFWithOCR(file) {
        const fileReader = new FileReader();
        fileReader.onload = async function () {
            const typedarray = new Uint8Array(this.result);
            const pdf = await pdfjsLib.getDocument({ data: typedarray }).promise;

            let finalText = '';

            for (let i = 1; i <= pdf.numPages; i++) {
                const page = await pdf.getPage(i);
                const viewport = page.getViewport({ scale: 2 });
                const canvas = document.createElement("canvas");
                const context = canvas.getContext("2d");

                canvas.height = viewport.height;
                canvas.width = viewport.width;

                await page.render({ canvasContext: context, viewport: viewport }).promise;

                const imageDataURL = canvas.toDataURL();

                const result = await Tesseract.recognize(
                    imageDataURL,
                    'eng',
                    { logger: m => console.log(m) }
                );

                finalText += `----- Page ${i} (OCR) -----\n${result.data.text.trim()}\n\n`;
            }

            textInput.value = finalText.trim();
        };
        fileReader.readAsArrayBuffer(file);
    }

    async function extractPPT(file) {
        try {
            const reader = new FileReader();
            reader.onload = async function (e) {
                const zip = await JSZip.loadAsync(e.target.result);
                const slideFiles = Object.keys(zip.files).filter(name =>
                    name.match(/^ppt\/slides\/slide\d+\.xml$/)
                ).sort((a, b) => {
                    const numA = parseInt(a.match(/slide(\d+)/)[1]);
                    const numB = parseInt(b.match(/slide(\d+)/)[1]);
                    return numA - numB;
                });

                let fullText = '';

                for (let i = 0; i < slideFiles.length; i++) {
                    const slideXML = await zip.files[slideFiles[i]].async("string");
                    const slideText = slideXML.match(/<a:t>(.*?)<\/a:t>/g)
                        ?.map(t => t.replace(/<\/?a:t>/g, ''))
                        .join(' ') || '';

                    fullText += `----- Slide ${i + 1} -----\n${slideText.trim()}\n\n`;
                }

                textInput.value = fullText.trim() || "No text found in slides.";
            };

            reader.readAsArrayBuffer(file);
        } catch (err) {
            console.error("PPTX Read Error:", err);
            textInput.value = "Error reading PPTX: " + err;
        }
    }

    translateBtn.addEventListener("click", async () => {
        let text = textInput.value.trim();
        let translateTo = toLanguage.value;

        if (!text) return;
        outputText.setAttribute("placeholder", "Translating...");

        let apiUrl = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=en-GB|${translateTo}`;

        try {
            let response = await fetch(apiUrl);
            let result = await response.json();

            if (result.responseData.translatedText) {
                outputText.value = result.responseData.translatedText;
                saveToHistory(text, result.responseData.translatedText);
            } else {
                outputText.value = "Translation failed!";
            }

            outputText.setAttribute("placeholder", "Your translation will appear here...");
        } catch (error) {
            console.error("Translation Error:", error);
            outputText.value = "Translation failed!";
        }
    });

    copyBtn.addEventListener("click", function () {
        outputText.select();
        document.execCommand("copy");
        alert("Text copied to clipboard!");
    });

    function saveToHistory(inputText, translatedText) {
        const history = JSON.parse(localStorage.getItem("translationHistory")) || [];
        history.push({ inputText, translatedText });
        localStorage.setItem("translationHistory", JSON.stringify(history));
    }
});
