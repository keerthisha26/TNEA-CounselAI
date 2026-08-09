const userInput = document.getElementById("userInput");
const sendButton = document.getElementById("sendButton");
const chatMessages = document.getElementById("chatMessages");

const typingIndicator =
    document.getElementById("typingIndicator");

const recommendationResults =
    document.getElementById("recommendationResults");

const collegeResults =
    document.getElementById("collegeResults");

const resultsCount =
    document.getElementById("resultsCount");


/* =====================================================
   USER DATA
===================================================== */

let step = 0;

let userData = {
    name: "",
    cutoff: "",
    community: "",
    district: "",
    branch: ""
};


/* =====================================================
   QUESTIONS
===================================================== */

const questions = [

    "Nice to meet you! 😊 What is your TNEA cutoff?",

    "Great! 👍 What is your community? (OC / BC / BCM / MBC / SC / SCA / ST)",

    "Which district do you prefer?",

    "Which branch are you interested in?",

    "Perfect! 🎯 I have collected your details. Let me find the best college options for you."

];


/* =====================================================
   CHAT SCROLL
   Only chat box scrolls.
===================================================== */

function scrollChatToBottom() {

    if (!chatMessages) {
        return;
    }

    requestAnimationFrame(function () {

        chatMessages.scrollTop =
            chatMessages.scrollHeight;

    });

}


/* =====================================================
   ADD MESSAGE
===================================================== */

function addMessage(message, type) {

    if (!chatMessages) {
        return;
    }


    const messageDiv =
        document.createElement("div");


    messageDiv.classList.add(
        "premium-message"
    );


    /* USER */

    if (type === "user") {

        messageDiv.classList.add("user");


        messageDiv.innerHTML = `

            <div class="premium-bubble user-bubble">

                <p>
                    ${escapeHTML(message)}
                </p>

            </div>

        `;

    }


    /* BOT */

    else {

        messageDiv.classList.add("bot");


        messageDiv.innerHTML = `

            <div class="premium-avatar">
                ✦
            </div>


            <div class="premium-bubble">

                <div class="bubble-label">
                    CounselAI
                </div>


                <p>
                    ${message}
                </p>

            </div>

        `;

    }


    chatMessages.appendChild(
        messageDiv
    );


    scrollChatToBottom();

}


/* =====================================================
   TYPING
===================================================== */

function showTyping() {

    if (typingIndicator) {

        typingIndicator.style.display =
            "flex";

    }


    scrollChatToBottom();

}


function hideTyping() {

    if (typingIndicator) {

        typingIndicator.style.display =
            "none";

    }

}


/* =====================================================
   SEND MESSAGE
===================================================== */

function sendMessage() {

    if (!userInput) {
        return;
    }


    const message =
        userInput.value.trim();


    if (message === "") {
        return;
    }


    addMessage(
        message,
        "user"
    );


    userInput.value = "";


    processMessage(message);

}


/* =====================================================
   PROCESS CHAT
===================================================== */

function processMessage(message) {


    /* -----------------------------------------------
       NAME
    ------------------------------------------------ */

    if (step === 0) {

        userData.name =
            message;


        showTyping();


        setTimeout(function () {

            hideTyping();


            addMessage(
                questions[0],
                "bot"
            );

        }, 500);

    }


    /* -----------------------------------------------
       CUTOFF
    ------------------------------------------------ */

    else if (step === 1) {

        userData.cutoff =
            message;


        showTyping();


        setTimeout(function () {

            hideTyping();


            addMessage(
                questions[1],
                "bot"
            );

        }, 500);

    }


    /* -----------------------------------------------
       COMMUNITY
    ------------------------------------------------ */

    else if (step === 2) {

        userData.community =
            message;


        showTyping();


        setTimeout(function () {

            hideTyping();


            addMessage(
                questions[2],
                "bot"
            );

        }, 500);

    }


    /* -----------------------------------------------
       DISTRICT
    ------------------------------------------------ */

    else if (step === 3) {

        userData.district =
            message;


        showTyping();


        setTimeout(function () {

            hideTyping();


            addMessage(
                questions[3],
                "bot"
            );

        }, 500);

    }


    /* -----------------------------------------------
       BRANCH
    ------------------------------------------------ */

    else if (step === 4) {

        userData.branch =
            message;


        showTyping();


        setTimeout(
            async function () {

                hideTyping();


                /*
                 * FIRST show final confirmation.
                 */

                addMessage(
                    questions[4],
                    "bot"
                );


                console.log(
                    "User Details:",
                    userData
                );


                try {

                    const response =
                        await fetch(
                            "/recommend",
                            {

                                method: "POST",

                                headers: {
                                    "Content-Type":
                                        "application/json"
                                },

                                body:
                                    JSON.stringify(
                                        userData
                                    )

                            }
                        );


                    if (!response.ok) {

                        throw new Error(
                            "Server returned " +
                            response.status
                        );

                    }


                    const data =
                        await response.json();


                    console.log(
                        "Backend Response:",
                        data
                    );


                    /*
                     * SHOW 10 RECOMMENDATIONS
                     */

                    if (
                        data.recommendations &&
                        data.recommendations.length > 0
                    ) {

                        displayRecommendations(
                            data.recommendations
                        );

                    }


                    else {

                        addMessage(
                            data.message ||
                            "Sorry 😔 No suitable colleges were found.",
                            "bot"
                        );

                    }


                }

                catch (error) {

                    console.error(
                        "Recommendation Error:",
                        error
                    );


                    addMessage(
                        "Sorry 😔 Something went wrong while finding colleges.",
                        "bot"
                    );

                }

            },
            700
        );

    }


    step++;

}


/* =====================================================
   DISPLAY RECOMMENDATIONS
===================================================== */

function displayRecommendations(
    recommendations
) {

    /*
     * Check existing HTML containers.
     */

    if (!recommendationResults) {

        console.error(
            "recommendationResults not found in chatbot.html"
        );

        return;

    }


    if (!collegeResults) {

        console.error(
            "collegeResults not found in chatbot.html"
        );

        return;

    }


    /*
     * Clear previous cards.
     */

    collegeResults.innerHTML = "";


    /*
     * Make results visible.
     */

    recommendationResults.style.display =
        "block";


    /*
     * VERY IMPORTANT:
     *
     * Move the EXISTING recommendation section
     * INSIDE the chat messages container.
     *
     * appendChild moves the same element.
     */

    chatMessages.appendChild(
        recommendationResults
    );


    /*
     * Update count.
     */

    if (resultsCount) {

        resultsCount.textContent =
            `${recommendations.length} Colleges`;

    }


    /*
     * Create every recommendation card.
     */

    recommendations.forEach(
        function (college, index) {

            const tier =
                String(
                    college.tier ||
                    "TARGET"
                ).toUpperCase();


            const tierClass =
                tier.toLowerCase();


            const collegeCutoff =
                Number(
                    college.cutoff
                );


            const studentCutoff =
                Number(
                    userData.cutoff
                );


            const difference =
                studentCutoff -
                collegeCutoff;


            const differenceText =
                difference >= 0
                    ? `+${difference.toFixed(2)}`
                    : difference.toFixed(2);


            /*
             * Create card.
             */

            const card =
                document.createElement(
                    "div"
                );


            card.className =
                `college-card ${tierClass}`;


            card.style.animationDelay =
                `${index * 0.05}s`;


            card.innerHTML = `

                <!-- CARD TOP -->

                <div class="college-card-top">

                    <div class="college-rank">

                        #${String(
                            index + 1
                        ).padStart(2, "0")}

                    </div>


                    <span
                        class="tier-badge ${tierClass}"
                    >

                        ${getTierIcon(tier)}

                        ${tier}

                    </span>

                </div>


                <!-- COLLEGE DETAILS -->

                <div class="college-main">

                    <h3>

                        ${escapeHTML(
                            college.college
                        )}

                    </h3>


                    <div class="college-meta">

                        <span>

                            📍

                            ${escapeHTML(
                                college.district ||
                                ""
                            )}

                        </span>


                        <span>

                            📚

                            ${escapeHTML(
                                college.branch ||
                                ""
                            )}

                        </span>

                    </div>

                </div>


                <!-- CUTOFF -->

                <div class="cutoff-section">


                    <div class="cutoff-item">

                        <span>
                            Your Cutoff
                        </span>


                        <strong>

                            ${formatNumber(
                                studentCutoff
                            )}

                        </strong>

                    </div>


                    <div class="cutoff-divider">
                        →
                    </div>


                    <div class="cutoff-item">

                        <span>
                            College Cutoff
                        </span>


                        <strong>

                            ${formatNumber(
                                collegeCutoff
                            )}

                        </strong>

                    </div>


                    <div
                        class="cutoff-difference ${
                            difference >= 0
                                ? "positive"
                                : "negative"
                        }"
                    >

                        ${differenceText}

                    </div>


                </div>


                <!-- FOOTER -->

                <div class="college-card-footer">

                    <span>

                        ${getTierMessage(
                            tier
                        )}

                    </span>


                    <span class="match-icon">

                        ✦

                    </span>

                </div>

            `;


            /*
             * Add card.
             */

            collegeResults.appendChild(
                card
            );

        }
    );


    /*
     * IMPORTANT:
     *
     * No scrollIntoView().
     * No window.scrollTo().
     * No jump to last card.
     *
     * Just keep the recommendation section
     * below the final bot message.
     */


    console.log(
        `${recommendations.length} recommendations displayed`
    );

}


/* =====================================================
   TIER ICON
===================================================== */

function getTierIcon(tier) {

    if (tier === "SAFE") {

        return "✓";

    }


    if (tier === "TARGET") {

        return "◆";

    }


    return "★";

}


/* =====================================================
   TIER MESSAGE
===================================================== */

function getTierMessage(tier) {

    if (tier === "SAFE") {

        return "Strong match for your cutoff";

    }


    if (tier === "TARGET") {

        return "Good match — worth considering";

    }


    return "Ambitious choice — competitive";

}


/* =====================================================
   FORMAT NUMBER
===================================================== */

function formatNumber(number) {

    if (
        Number.isInteger(number)
    ) {

        return number.toString();

    }


    return number.toFixed(2);

}


/* =====================================================
   ESCAPE HTML
===================================================== */

function escapeHTML(value) {

    return String(value)

        .replace(
            /&/g,
            "&amp;"
        )

        .replace(
            /</g,
            "&lt;"
        )

        .replace(
            />/g,
            "&gt;"
        )

        .replace(
            /"/g,
            "&quot;"
        )

        .replace(
            /'/g,
            "&#039;"
        );

}


/* =====================================================
   SEND BUTTON
===================================================== */

if (sendButton) {

    sendButton.addEventListener(
        "click",
        sendMessage
    );

}


/* =====================================================
   ENTER KEY
===================================================== */

if (userInput) {

    userInput.addEventListener(
        "keydown",
        function (event) {

            if (
                event.key === "Enter"
            ) {

                event.preventDefault();

                sendMessage();

            }

        }
    );

}


/* =====================================================
   INITIAL LOAD
===================================================== */

window.addEventListener(
    "load",
    function () {

        if (chatMessages) {

            chatMessages.scrollTop = 0;

        }

    }
);