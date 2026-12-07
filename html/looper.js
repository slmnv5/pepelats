"use strict";

const SCR_COLS = 30;
const BW_S = '<span style="color: black; background-color: rgb(200, 200, 200);">';
const BY_S = '<span style="color: black; background-color: yellow;">';
const END_S = "</span>";

const RED_P = '<p style="color: rgb(250, 30, 30);">';
const GREEN_P = '<p style="color: rgb(30, 250, 30);">';
const YELLOW_P = '<p style="color: yellow;">';

let ERR_COUNT = 0;
const SCR_INFO = {
    first_pos: 0,
    longest_pos: 0,
    first_delta: 0.2,
    longest_delta: 0.1,
    is_rec: 0,
    sleep_tm: 1
};

function escapeHtml(str) {
    return str
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
}

function padCenter(str, width, padChar = ".") {
    const clipped = str.slice(0, width);
    const padLeft = Math.floor((width - clipped.length) / 2);
    return clipped.padStart(clipped.length + padLeft, padChar).padEnd(width, padChar);
}

function toColIndex(pos) {
    return Math.min(Math.max(0, Math.floor(SCR_COLS * pos)), SCR_COLS - 1);
}

function getHeaderHtml(s, first_pos, longest_pos, showLongest) {
    const p1 = toColIndex(first_pos);
    const p2 = showLongest ? toColIndex(longest_pos) : -1;

    if (p2 < 0 || p1 === p2) {
        return `<p>${escapeHtml(s.slice(0, p1))}${BW_S}${escapeHtml(s[p1])}${END_S}${escapeHtml(s.slice(p1 + 1))}</p>`;
    }
    if (p2 < p1) {
        return (
            `<p>${escapeHtml(s.slice(0, p2))}${BY_S}${escapeHtml(s[p2])}${END_S}` +
            `${escapeHtml(s.slice(p2 + 1, p1))}${BW_S}${escapeHtml(s[p1])}${END_S}` +
            `${escapeHtml(s.slice(p1 + 1))}</p>`
        );
    }
    return (
        `<p>${escapeHtml(s.slice(0, p1))}${BW_S}${escapeHtml(s[p1])}${END_S}` +
        `${escapeHtml(s.slice(p1 + 1, p2))}${BY_S}${escapeHtml(s[p2])}${END_S}` +
        `${escapeHtml(s.slice(p2 + 1))}</p>`
    );
}

function getContentHtml(content, is_rec) {
    if (!content) return "";
    let result = "";
    for (const line of content.split("\n")) {
        if (!line) continue;
        const safeLine = escapeHtml(line);
        if (line[0] === "*") {
            result += (is_rec > 0 ? RED_P : GREEN_P) + safeLine + "</p>";
        } else if (line[0] === ">") {
            result += YELLOW_P + safeLine + "</p>";
        } else {
            result += "<p>" + safeLine + "</p>";
        }
    }
    return result;
}

document.addEventListener("DOMContentLoaded", () => {
    const HEADER = document.getElementById("header");
    const DESCRIPTION = document.getElementById("description");
    const CONTENT = document.getElementById("content");
    let HEADER_TEXT = padCenter("press button to start looper", SCR_COLS);

    function drawPage() {
        SCR_INFO.first_pos = (SCR_INFO.first_pos + SCR_INFO.first_delta) % 1;
        SCR_INFO.longest_pos = (SCR_INFO.longest_pos + SCR_INFO.longest_delta) % 1;
        const showLongest = SCR_INFO.longest_delta !== SCR_INFO.first_delta;

        HEADER.innerHTML = getHeaderHtml(
            HEADER_TEXT,
            SCR_INFO.first_pos,
            SCR_INFO.longest_pos,
            showLongest
        );

        if (ERR_COUNT > 10) {
            console.log("Stopped page updates");
            return;
        }
        const delayMs = Math.max(0.05, Number(SCR_INFO.sleep_tm) || 1) * 1000;
        setTimeout(drawPage, delayMs);
    }

    const EVENT_SRC = new EventSource("/update");

    EVENT_SRC.onmessage = function (event) {
        let freshData;
        try {
            freshData = JSON.parse(event.data);
        } catch (error) {
            console.error("Skipping malformed event stream data:", error);
            ERR_COUNT++;
            return;
        }

        ERR_COUNT = 0;
        SCR_INFO.is_rec = freshData.is_rec;
        SCR_INFO.sleep_tm = freshData.sleep_tm;
        SCR_INFO.first_delta = freshData.first_delta;
        SCR_INFO.longest_delta = freshData.longest_delta;
        SCR_INFO.first_pos = freshData.first_pos;
        SCR_INFO.longest_pos = freshData.longest_pos;

        DESCRIPTION.textContent = freshData.description ?? "";
        CONTENT.innerHTML = getContentHtml(freshData.content, SCR_INFO.is_rec);
        HEADER_TEXT = padCenter(freshData.header ?? "", SCR_COLS);
    };

    EVENT_SRC.onerror = function (error) {
        ERR_COUNT++;
        console.error("EventSource failed: ", error, ERR_COUNT);
        if (ERR_COUNT > 10) {
            EVENT_SRC.close();
            console.log("Disconnected from the event source.");
        }
    };

    drawPage();
});
