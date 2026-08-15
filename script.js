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
   CONVERSATIONAL USER PROFILE
===================================================== */

let userData = {
    name: "",
    cutoff: "",
    community: "",
    district: "",
    branch: ""
};

function norm(s) { return String(s || "").trim().toLowerCase(); }

function extractCutoff(s) {
    const m = s.match(/(?:cutoff|cut[\s-]*off|mark|score)\s*(?:is|=|:)?\s*(\d+(?:\.\d+)?)/i);
    if (m) return m[1];
    const n = s.match(/\b(1[0-9]{2}(?:\.\d+)?|200(?:\.0+)?)\b/);
    return n ? n[1] : "";
}

function extractCommunity(s) {
    const m = s.toUpperCase().match(/\b(BCM|MBC|SCA|BC|SC|ST|OC)\b/);
    return m ? m[1] : "";
}

function extractBranch(s) {
    const t = norm(s);
    const map = [
        ["artificial intelligence and data science","AIDS"],
        ["artificial intelligence","AIDS"], ["data science","AIDS"],
        ["computer science","CSE"], ["cse","CSE"],
        ["electronics and communication","ECE"], ["ece","ECE"],
        ["electrical and electronics","EEE"], ["eee","EEE"],
        ["information technology","IT"], [" it ","IT"],
        ["mechanical","Mechanical"], ["mech","Mechanical"],
        ["civil","Civil"]
    ];
    for (const [key,val] of map) {
        if (t.includes(key) || (key === " it " && ` ${t} `.includes(key))) return val;
    }
    return "";
}

function extractDistrict(s) {
    const t = norm(s);
    const districts = ["Chennai","Coimbatore","Madurai","Salem","Trichy",
        "Tiruchirappalli","Tirunelveli","Erode","Vellore","Thanjavur",
        "Thoothukudi","Dindigul","Kanchipuram","Tiruppur","Namakkal",
        "Karur","Cuddalore","Villupuram","Dharmapuri","Krishnagiri","Hosur"];
    return districts.find(d => t.includes(d.toLowerCase())) || "";
}

function extractName(s) {
    const m = s.match(/(?:my name is|i am|i'm|call me)\s+([a-z][a-z\s'-]{1,30})/i);
    return m ? m[1].trim() : "";
}

function updateProfile(s) {
    const c=extractCutoff(s), com=extractCommunity(s), d=extractDistrict(s),
          b=extractBranch(s), n=extractName(s);
    if (c) userData.cutoff=c;
    if (com) userData.community=com;
    if (d) userData.district=d;
    if (b) userData.branch=b;
    if (n) userData.name=n;
}

function missing() {
    return ["cutoff","community","district","branch"].filter(k => !userData[k]);
}

function summary() {
    const p=[];
    if (userData.cutoff) p.push(`a cutoff of ${userData.cutoff}`);
    if (userData.community) p.push(`${userData.community} category`);
    if (userData.branch) p.push(`${userData.branch} as your preferred branch`);
    if (userData.district) p.push(`${userData.district} as your preferred location`);
    return p.length ? `I have ${p.join(", ")}.` : "I don't have your counselling details yet.";
}

function missingQuestion() {
    const m=missing()[0];
    if (m==="cutoff") return "What cutoff are you working with? You can just type the number.";
    if (m==="community") return "And which community are you applying under — BC, BCM, MBC, SC, SCA, ST or OC?";
    if (m==="district") return "Do you have a preferred district, or are you open to different locations?";
    if (m==="branch") return "What branch are you mainly looking for — CSE, ECE, EEE, IT, Mechanical, Civil, or something else?";
    return "";
}

function isGreeting(s) { return /^(hi|hello|hey|hii|good morning|good afternoon|good evening)\b/i.test(s.trim()); }

function isProfileQuestion(s) {
    const t=norm(s);
    return /my cutoff|which cutoff|my community|which community|my branch|which branch|my district|which district|my details|what did i tell you|what do you know about me/.test(t);
}

function isRecommendationRequest(s) {
    const t=norm(s);
    return /what colleges|which colleges|college can i get|colleges can i get|recommend|suggest colleges|show me colleges|college options|safe colleges|target colleges|dream colleges|can i get/.test(t);
}

function isChangeRequest(s) {
    return /change my|update my|instead|actually|forget/.test(norm(s));
}

function scrollChatToBottom() {
    if (!chatMessages) return;
    requestAnimationFrame(() => chatMessages.scrollTop = chatMessages.scrollHeight);
}

function addMessage(message,type) {
    if (!chatMessages) return;
    const d=document.createElement("div");
    d.classList.add("premium-message",type);
    d.innerHTML = type==="user"
        ? `<div class="premium-bubble user-bubble"><p>${escapeHTML(message)}</p></div>`
        : `<div class="premium-avatar">✦</div><div class="premium-bubble"><div class="bubble-label">CounselAI</div><p>${message}</p></div>`;
    chatMessages.appendChild(d);
    scrollChatToBottom();
}

function showTyping() {
    if (typingIndicator) typingIndicator.style.display="flex";
    scrollChatToBottom();
}

function hideTyping() {
    if (typingIndicator) typingIndicator.style.display="none";
}

async function fetchRecommendations() {
    if (!userData.cutoff || !userData.community) {
        addMessage(`I can help with that. ${missingQuestion()}`,"bot");
        return;
    }

    showTyping();
    try {
        const response=await fetch("/recommend",{
            method:"POST",
            headers:{"Content-Type":"application/json"},
            body:JSON.stringify(userData)
        });
        if (!response.ok) throw new Error("Server returned "+response.status);
        const data=await response.json();
        hideTyping();

        if (data.recommendations && data.recommendations.length) {
            addMessage(`Yep — I found some options based on ${summary()}`,"bot");
            displayRecommendations(data.recommendations);
        } else {
            addMessage(data.message || "I couldn't find a good match with those preferences.","bot");
        }
    } catch(e) {
        hideTyping();
        console.error(e);
        addMessage("I couldn't load the college options right now. Try again in a moment.","bot");
    }
}

function processMessage(message) {
    updateProfile(message);
    const t=norm(message);

    if (isGreeting(message)) {
        showTyping();
        setTimeout(() => {
            hideTyping();
            addMessage(
                missing().length===4
                ? "Hey! 👋 I'm CounselAI. You can talk to me normally — you don't have to answer questions one by one. Tell me whatever you already know about your cutoff, branch, community or preferred location."
                : `Hey again! 😊 ${summary()} What would you like to know?`,
                "bot"
            );
        },350);
        return;
    }

    if (isProfileQuestion(message)) {
        showTyping();
        setTimeout(() => {
            hideTyping();
            if (t.includes("cutoff")) addMessage(userData.cutoff ? `Your cutoff is ${userData.cutoff}.` : "You haven't given me your cutoff yet.","bot");
            else if (t.includes("community")) addMessage(userData.community ? `You're applying under the ${userData.community} category.` : "You haven't told me your community yet.","bot");
            else if (t.includes("branch")) addMessage(userData.branch ? `You said you're mainly interested in ${userData.branch}.` : "You haven't picked a branch yet.","bot");
            else if (t.includes("district")) addMessage(userData.district ? `${userData.district} is the location you've mentioned.` : "You haven't given me a preferred district yet.","bot");
            else addMessage(`${summary()}${missing().length ? " I'm still missing your "+missing().join(", ")+".":""}`,"bot");
        },300);
        return;
    }

    if (isChangeRequest(message)) {
        showTyping();
        setTimeout(() => {
            hideTyping();
            addMessage(`Sure, no problem. I've updated what I understood. ${summary()}`,"bot");
        },300);
        return;
    }

    if (isRecommendationRequest(message)) {
        fetchRecommendations();
        return;
    }

    showTyping();
    setTimeout(() => {
        hideTyping();
        if (!missing().length)
            addMessage(`Perfect, I've got the main details. ${summary()} I can check the colleges that fit these preferences whenever you're ready.`,"bot");
        else
            addMessage(`Got it. ${summary()} ${missingQuestion()}`,"bot");
    },400);
}

function sendMessage() {
    if (!userInput) return;
    const message=userInput.value.trim();
    if (!message) return;
    addMessage(message,"user");
    userInput.value="";
    processMessage(message);
}

if (sendButton) sendButton.addEventListener("click",sendMessage);
if (userInput) userInput.addEventListener("keydown",e => {
    if (e.key==="Enter") { e.preventDefault(); sendMessage(); }
});

window.addEventListener("load",() => {
    if (chatMessages) chatMessages.scrollTop=0;
});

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