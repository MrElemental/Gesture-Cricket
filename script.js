//Large Sections Reference
const box1 = document.querySelector("#first-container");
const box2 = document.querySelector("#second-container");
const box3 = document.querySelector("#third-container");
const box4 = document.querySelector("#fourth-container");
const box5 = document.querySelector("#fifth-container");
const allBox = document.querySelectorAll(".box");

//Buttons Reference
const playButton = document.querySelector("#play-button");
const tossButton = document.querySelectorAll(".toss-button");
const choiceButton = document.querySelectorAll(".choice-button");
const inningButton = document.querySelectorAll(".inning-button");

//Other Reference
const messageDuringPlay = document.querySelector("#show-play");
const userScoreText = document.querySelector("#user-score");
const aiScoreText = document.querySelector("#ai-score");
const targetText = document.querySelector("#target");
const extrInfo = document.querySelector('#extra-info');
const finalVerdictText = document.querySelector("#final-verdict");
const statsText = document.querySelector("#stats");
const gradientCircle = document.querySelector(".gradient-circle");

//Functions
function biasedRandom(weights) {
  const totalWeight = Object.values(weights).reduce((a, b) => a + b, 0);
  const random = Math.random() * totalWeight; // between 0 and totalWeight
  let cumulative = 0;

  for (const [key, weight] of Object.entries(weights)) {
    cumulative += weight;
    if (random < cumulative) {
      return Number(key);
    }
  }
}

function deriveChoice(choiceA, choiceB) {
    let countA = 0;
    let countB = 0;

    for (let index = 0; index < 1000000; index++) {
        let toss = Math.floor(Math.random() * 2); // 0 or 1 only
        if (toss === 0) countA++;
        else countB++;
    }

    return countA > countB ? choiceA : choiceB;
}

function returnObject(commonChoice) {
    let a = {};
    for (let i = 1; i <= 6; i++) {
        a[i] = commonChoice[i] || 15;
    }
    return a;
}

function weightsToChoice(weights) {
    let response = biasedRandom(weights);
    return response;
}

function highLowMidPass(val) {
    if (val > 4) return "high";
    if (val < 3) return "low";
    return "mid";
}

function isSwitchingPattern(history) {
    if (!history || history.length < 3) return false;
    let switches = 0;
    for (let index = 1; index < history.length; index++) {
        const prev = highLowMidPass(history[index-1]);
        const curr = highLowMidPass(history[index]);
        if (prev !== 'mid' && curr !== 'mid' && prev !== curr) switches++;
    }
    return switches>=2;
}

function ballingBot(runs, streak, balls, commonChoice, lastBall, lastStreak, streakChoice, streakZeroStreak, secondLastBall, thirdLastBall, thisBall, lastOver) {
    let weights = {
        1 : 10,
        2 : 10,
        3 : 15,
        4 : 20,
        5 : 25,
        6 : 30
    };
    let response = 0;
    let momentum = (runs / balls) + (streak * 0.5) + (streakZeroStreak * 0.35);
    let switchingStreak = 0;
    let savageSum = 0;

    if (balls <= 1) {
        response = weightsToChoice(weights);
    } else if (balls <= 4 && streak > 0) {
        response = Object.keys(commonChoice).reduce((a, b) => 
        commonChoice[a] > commonChoice[b] ? a : b
        );
    } else if (balls <= 4 || (balls > 4 && (runs/balls) > 3)) {
        response = biasedRandom({4:1, 5:1, 6:1, 1:0.4, 2:0.4, 3:0.4});
    } else if (balls > 4 && (runs/balls) <= 3) {
        response = biasedRandom({3:50, 2:30, 1:20, 4:10, 5:10, 6:10});
    } else {
        response = weightsToChoice(weights);
    }

    if (streak >= 2) {
        response = streakChoice;
    } else if (streakZeroStreak >= 2) {
        response = biasedRandom(commonChoice);
    } else response = weightsToChoice(weights);

    if ((lastBall + secondLastBall + thirdLastBall) <= 9 && balls > 4) {
        response = biasedRandom({
            [Math.max(lastBall, secondLastBall, thirdLastBall)] : 40,
            1: 15,
            2: 20,
            3: 25
        });
    } else if ((runs/balls) > 3 && (runs/balls) > 4) {
        response = biasedRandom({1:5, 2:15, 3:25, 4:25, 5:15, 6:10})
    } else if (momentum > 3.5) {
        response = biasedRandom({1:5, 2:10, 3:15, 4:25, 5:25, 6:20});
    } else if (momentum < 2.5) {
        response = biasedRandom({1:25, 2:25, 3:20, 4:10, 5:10, 6:10});
    }

    if (isSwitchingPattern(lastOver)) {
        let sum = 0;
        lastOver.forEach(element => {
            sum+=element;
        });

        if (sum/6 >= 4) {
            response = biasedRandom({
                1:5,
                2:5,
                3:10,
                4:15,
                5:30,
                6:30,
                thisBall:10
            });
        } else if (sum/6 <=3) {
            response = biasedRandom({1:7, 2:8, 3:30, 4:40, 5:12, 6:13});
        } else {
            response = biasedRandom({1:5, 2:5, 3:25, 4:30, 5:10, 6:10});
        }
    }

    if (streak >= 2) {
        response = thisBall;
    }
    if (response === 0) response++;

    lastOver.forEach(element => {
        savageSum += Object.values(lastOver);
    });
    if (savageSum/6 >= 5) {
        response = biasedRandom({
            [thisBall] : 90,
            [response] : 10
        });
    }

    response = biasedRandom({
        [thisBall] : 10,
        [response] : 90
    });
    return response;
}

function battingBot(userBowl) {
    let response = biasedRandom({1:15, 2:20, 3:20, 4:25, 5:35, 6:40});
    let mostOptimalChoice = 0;
    if (userBowl === 6) {
        mostOptimalChoice = 5;
    } else {
        mostOptimalChoice = 6;
    }
    response = biasedRandom({
        [response] : 80,
        [mostOptimalChoice] : 20
    });
    if (response === 0) {
        response++;
    }
    
    return response;
}

function aiPlayTurn(userBallChoice, target) {
    let aiBat = battingBot(userBallChoice);
    let thisAiBall = aiBat;
    let verdict = '';
    if (aiRuns + thisAiBall > target) thisAiBall = target - aiRuns;

    aiRuns += thisAiBall;
    aiBalls += 1;

    userScoreText.style.display = 'none';
    aiScoreText.style.display = 'block';
    aiScoreText.textContent = `AI's Score: ${aiRuns}`;
    messageDuringPlay.textContent = `The AI has hit ${thisAiBall} run(s)!`;

    if (aiRuns >= target) {
        aiSecondOut = true;
        verdict = 'lost'; // AI reached or passed target → you lose
    } else if (aiBat === userBallChoice) {
        aiSecondOut = true;
        verdict = 'won'; // AI out before reaching target → you win
    } else {
        aiSecondOut = false;
        verdict = ''; // game still going
    }

    return { aiSecondOut, verdict };
}

//Variables for toss
let tossByAi = Math.floor(Math.random()*3);
let count1 = 0;
let count2 = 0;
let aiTossChosen = false;
let aiTossChoice = '';

//Variables for choice
let userChoiceAgreement = false;
let userFinalChoice = '';
let gameFinalChoice = '';

//Variables for innings
let currentPhase = 1;
let runs = 0;
let target = 1;
let balls = 0;
let commonChoice = {
    1 : 0,
    2 : 0,
    3 : 0,
    4 : 0,
    5 : 0,
    6 : 0
};
let lastOver = [];
let streak = 0;
let streakChoice = 0;
let lastStreak = 0;
let lastBall = 0;
let secondLastBall = 0;
let thirdLastBall = 0;
let streakZeroStreak = 0;
let mostCommonChoice = 1;
let mostCommonChoiceRepitition = 0;
let statusEnd = '';
const weights = {
    1:15,
    2:15,
    3:25,
    4:30,
    5:35,
    6:40
};
//ai's variables
let aiRuns = 0;
let aiTarget = 0;
let aiBalls = 0;
//booleans
let UserFirstOut = false;
let aiFirstOut = false;
let UserSecondOut = false;
let aiSecondOut = false;

aiTossChoice = deriveChoice("heads", "tails");

playButton.addEventListener('click',() => {
    box1.style.display = "none";
    box2.style.display = "flex";
});
tossButton[0].addEventListener('click', () => {
    box2.style.display = 'none';
    const toss = "heads";

    if (toss != aiTossChoice) {
        box3.style.display = "flex";
    } else {
        box4.style.display = "flex";
        gameFinalChoice = deriveChoice("batting", "balling");

        if (gameFinalChoice === "batting") {
            messageDuringPlay.textContent = "Make an unbeatable target! It's your time to play!";
            aiScoreText.style.display = 'none';
        } else {
            messageDuringPlay.textContent = "Don't let the computer score high!";
        }
    }
});
tossButton[1].addEventListener('click', () => {
    box2.style.display = 'none';
    const toss = "tails";

    if (toss != aiTossChoice) {
        box3.style.display = "flex";
    } else {
        box4.style.display = "flex";
        gameFinalChoice = deriveChoice("batting", "balling");

        if (gameFinalChoice === "batting") {
            UserFirstOut = false;
            aiSecondOut = false;
            messageDuringPlay.textContent = "Make an unbeatable target! It's your time to play!";
            aiScoreText.style.display = 'none';
        } else {
            aiFirstOut = false;
            UserSecondOut = false;
            messageDuringPlay.textContent = "Don't let the computer score high!";
        }
    }
});
choiceButton[0].addEventListener('click', () => {
    box3.style.display = 'none';
    box4.style.display = "flex";
    aiScoreText.style.display = 'none';
    gameFinalChoice = "batting";
    targetText.textContent = `${runs} runs`
    messageDuringPlay.textContent = "Make an unbeatable target! It's your time to play!";
});
choiceButton[1].addEventListener('click', () => {
    box3.style.display = 'none';
    box4.style.display = "flex";
    gameFinalChoice = "balling";
    messageDuringPlay.textContent = "Don't make the computer score high";
});

inningButton.forEach((btn, i) => {
    btn.addEventListener('click', () => {
        if (gameFinalChoice === "batting" && UserFirstOut === false) {  
            userScoreText.style.display = 'block';
            if (i + 1 === lastBall) {
                streak += 1;
                streakChoice = lastBall;
                streakZeroStreak = 0;
            } else {
                lastStreak = streak;
                streak = 0;
                streakZeroStreak++;
            }
            lastBall = i + 1;
            secondLastBall = lastBall;
            thirdLastBall = secondLastBall;
            commonChoice[i+1] += 1;
            lastOver.push(i+1)
            if (lastOver.length > 6) {
                lastOver.shift();
            }

            Object.entries(commonChoice).forEach(([key, value]) => {
                if (value >= commonChoice[mostCommonChoice]) {
                    mostCommonChoice = key;
                    mostCommonChoiceRepitition = value;
                }
            });

            balls += 1;

            let aiBowl = ballingBot(runs, streak, balls, commonChoice, lastBall, lastStreak, streakChoice, streakZeroStreak, secondLastBall, thirdLastBall, i+1, lastOver);
            console.log(aiBowl);
            if (i + 1 === aiBowl) {
                console.log('OUT!');
            }

            if (aiBowl !== i+1) {
                runs += i + 1;
                target = runs + 1;

                userScoreText.textContent = `Your Score: ${runs}`;
                targetText.textContent = `AI's target: ${target} runs`;
                messageDuringPlay.textContent = `You hit ${i + 1} run(s)!`;
                extrInfo.innerHTML = `You have lasted ${balls} bowls and you have been using the same inning ${streak} times. Your last inning was ${lastBall} and you have been making unique choice for ${streakZeroStreak} balls.`;
            } else {
                userScoreText.style.display = 'none';
                targetText.textContent = `AI's target: ${target} runs`;
                messageDuringPlay.textContent = `You are out, now it's AI's turn to play`;
                extrInfo.innerHTML = "<br><br>"
                UserFirstOut = true;
                aiTarget = target;
            }
        }  else if (gameFinalChoice === "batting" && UserFirstOut === true && aiSecondOut === false) {
            if (target <= 0) return;

            let aiPlayTurnVar = aiPlayTurn(i + 1, target);
            if (aiPlayTurnVar.aiSecondOut) {
                aiSecondOut = true;
                box5.style.display = 'flex';
                box4.style.display = 'none';

                statusEnd = aiPlayTurnVar.verdict;
                if (statusEnd === 'won') {
                    finalVerdictText.textContent = "🎉 Congratulations for Winning!";
                    statsText.textContent = `You gave a target of ${runs + 1} run(s) to the AI with ${balls} ball(s), and you beat the AI at ${aiRuns} run(s).`;
                } else {
                    finalVerdictText.textContent = "😢 You Lost — But don’t give up!";
                    statsText.textContent = `You gave a target of ${runs + 1} run(s) to the AI with ${balls} ball(s), and the AI beat you with ${aiBalls} ball(s).`;
                }
            }
        } else if (gameFinalChoice === "balling" && aiFirstOut === false) {
            userScoreText.style.display = "none";
            let aiPlayTurnVar = battingBot(i+1);
            aiBalls += 1;
            if (aiPlayTurnVar !== i+1) {
                aiRuns += aiPlayTurnVar;
                aiTarget = aiRuns + 1;

                aiScoreText.textContent = `AI's Score: ${aiRuns} runs`;
                targetText.textContent = `Your Target: ${aiTarget} runs`;
                messageDuringPlay.textContent = `The AI has hit ${aiPlayTurnVar} run(s)!`;
            } else {
                aiFirstOut = true;

                aiScoreText.style.display = 'none';
                userScoreText.style.display = 'block';
                messageDuringPlay.textContent = 'The AI is now OUT. Can you beat his target?'
            }
        } else {
            if (i + 1 === lastBall) {
                streak += 1;
                streakChoice = lastBall;
                streakZeroStreak = 0;
            } else {
                lastStreak = streak;
                streak = 0;
                streakZeroStreak++;
            }
            lastBall = i + 1;
            secondLastBall = lastBall;
            thirdLastBall = secondLastBall;
            commonChoice[i+1] += 1;
            lastOver.push(i+1)
            if (lastOver.length > 6) {
                lastOver.shift();
            }

            Object.entries(commonChoice).forEach(([key, value]) => {
                if (value >= commonChoice[mostCommonChoice]) {
                    mostCommonChoice = key;
                    mostCommonChoiceRepitition = value;
                }
            });

            balls += 1;

            let aiBowl = ballingBot(runs, streak, balls, commonChoice, lastBall, lastStreak, streakChoice, streakZeroStreak, secondLastBall, thirdLastBall, i+1, lastOver);
            console.log(aiBowl);
            if (i + 1 === aiBowl) {
                console.log('OUT!');
            }

            if (aiBowl !== i+1 && runs < aiTarget) {
                runs += i + 1;

                userScoreText.textContent = `Your Score: ${runs}`;
                targetText.textContent = `Your target: ${aiTarget} runs`;
                messageDuringPlay.textContent = `You hit ${i + 1} run(s)!`;
                extrInfo.innerHTML = `You have lasted ${balls} bowls and you have been using the same inning ${streak} times. Your last inning was ${lastBall} and you have been making unique choice for ${streakZeroStreak} balls.`;
            } else if (runs >= aiTarget) {
                box4.style.display = 'none';
                box5.style.display = 'flex';
                UserSecondOut = true;

                finalVerdictText.textContent = "🎉 Congratulations for Winning!";
                statsText.textContent = `The AI gave you a target of ${aiRuns + 1} run(s) with ${aiBalls} ball(s), and you beat the AI with ${balls} ball(s).`;
            } else {
                box4.style.display = 'none';
                box5.style.display = 'flex';
                UserSecondOut = true;

                finalVerdictText.textContent = "😢 You Lost — But don’t give up!";
                statsText.textContent = `The AI gave you a target of ${aiRuns + 1} run(s) with ${aiBalls} ball(s), and you lost with ${aiTarget - runs} run(s).`;
            }
        }
    });
});

//theme
let themes = [
    "linear-gradient(270deg, #ff9afc, #c4f2fa, #fbecc2, #a6c1ee)",
    "linear-gradient(270deg, #9ab5ffff, #cefac4ff, #fbecc2, #eea6e4ff)",
    "linear-gradient(270deg, #ff9a9aff, #c4f2fa, #fbc2e5ff, #a6eeb9ff)",
    "linear-gradient(270deg, #bd9affff, #c4cafaff, #c2fbfaff, #c7a6eeff)",
    "linear-gradient(270deg, #9affe4ff, #c4f2fa, #c9fbc2ff, #e3eea6ff)",
    "linear-gradient(270deg, #ff9ab7ff, #fad9c4ff, #fbc2c2ff, #e7eea6ff)"
];
let numberInText = [
    'first',
    'second',
    'third',
    'fourth',
    'fifth'
];
let themeIndex = 0;

gradientCircle.addEventListener('click', () => {
    themeIndex = (themeIndex + 1) % themes.length;

    if (themeIndex >= 6) {
        gradientCircle.style.background = themes[0];
        numberInText.forEach(grad => {
            document.querySelector(`#${grad}-container`).style.background = themes[0];
        });
    }

    gradientCircle.style.background = themes[themeIndex];
    numberInText.forEach(grad => {
        document.querySelector(`#${grad}-container`).style.background = themes[themeIndex];
        document.querySelector(`#${grad}-container`).style.backgroundSize = "600% 600%";
        document.querySelector(`#${grad}-container`).style.animation = "gradientShift 12s ease infinite";
    });
});
