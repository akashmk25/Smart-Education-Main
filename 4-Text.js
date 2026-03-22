document.addEventListener("DOMContentLoaded", () => {
    const textInput = document.getElementById("textInput"),
        outputText = document.getElementById("outputText"),
        toLanguage = document.querySelector(".to-language"),
        translateBtn = document.getElementById("translateBtn"),
        copyBtn = document.getElementById("copyBtn");

    // Translation functionality
    translateBtn.addEventListener("click", async () => {
        let text = textInput.value.trim(),
            translateTo = toLanguage.value;

        if (!text) return;
        outputText.setAttribute("placeholder", "Translating...");

        // Split text into chunks of 500 characters
        const chunkSize = 500;
        const chunks = splitTextIntoChunks(text, chunkSize);
        let translatedText = '';

        try {
            for (let chunk of chunks) {
                let apiUrl = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(chunk)}&langpair=en-GB|${translateTo}`;
                let response = await fetch(apiUrl);
                let result = await response.json();

                if (result.responseData.translatedText) {
                    translatedText += result.responseData.translatedText + " ";
                } else {
                    outputText.value = "Translation failed!";
                    return;
                }
            }

            outputText.value = translatedText.trim();

            // Save translation to history
            saveToHistory(text, translatedText.trim());
        } catch (error) {
            console.error("Translation Error:", error);
            outputText.value = "Translation failed!";
        }

        outputText.setAttribute("placeholder", "Your translation will appear here...");
    });

    // Copy to clipboard functionality
    copyBtn.addEventListener("click", function () {
        outputText.select();
        document.execCommand("copy");
        alert("Text copied to clipboard!");
    });

    // Function to split text into chunks
    function splitTextIntoChunks(text, chunkSize) {
        const chunks = [];
        for (let i = 0; i < text.length; i += chunkSize) {
            chunks.push(text.substring(i, i + chunkSize));
        }
        return chunks;
    }

    // Function to save translation history to localStorage
    function saveToHistory(inputText, translatedText) {
        const history = JSON.parse(localStorage.getItem("translationHistory")) || [];
        history.push({ inputText, translatedText });
        localStorage.setItem("translationHistory", JSON.stringify(history));
    }
});
