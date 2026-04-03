document.addEventListener('DOMContentLoaded', () => {
    // --- LOGICA DEL GIOCO ---
    const gameState = {
        currentDilemmaIndex: 0,
        totalScore: 0,
        choices: [],
        dilemmas: [
            {
                title: "Dilemma 1: Scelta dell'Energia",
                description: "Dobbiamo decidere se investire in energia rinnovabile (più costosa inizialmente) o mantenere i fornitori tradizionali a basso costo.",
                arguments: [
                    { text: "Richiedere la certificazione ISO 50001 per l'efficienza energetica.", affects: ['IT/Infra', 'Compliance'], points: 2 },
                    { text: "Evidenziare i benefici reputazionali di un PUE (Power Usage Effectiveness) basso.", affects: ['Marketing', 'IT/Infra'], points: 2 },
                    { text: "Introdurre clausole per la trasparenza sulla Carbon Intensity (CUE) della regione del datacenter.", affects: ['R&D', 'Compliance'], points: 2 },
                    { text: "Lanciare una campagna di marketing per piantare alberi e compensare le emissioni.", affects: [], points: 0 }
                ]
            },
            {
                title: "Dilemma 2: Gestione dei Rifiuti Elettronici (E-waste)",
                description: "L'hardware obsoleto deve essere sostituito. Scegliamo un fornitore di smaltimento certificato (più caro) o uno più economico?",
                arguments: [
                    { text: "Inserire una clausola che obbliga il fornitore a fornire un report di tracciabilità del riciclo.", affects: ['Supply Chain', 'Compliance'], points: 2 },
                    { text: "Promuovere un programma di 'seconda vita' per i device, donando l'hardware funzionante.", affects: ['Marketing', 'IT/Infra'], points: 2 },
                    { text: "Valutare fornitori che offrono una percentuale di hardware ricondizionato per i nuovi acquisti.", affects: ['Supply Chain', 'R&D'], points: 2 },
                    { text: "Acquistare crediti di carbonio per l'e-waste prodotto.", affects: [], points: 0 }
                ]
            },
            {
                title: "Dilemma 3: Adozione di Software Ottimizzato",
                description: "Possiamo sviluppare software più efficiente, ma richiederà più tempo, rallentando il time-to-market. Cosa prioritizziamo?",
                arguments: [
                    { text: "Integrare metriche di eco-design (es. SCI) nel processo di sviluppo e nei requisiti contrattuali.", affects: ['R&D', 'IT/Infra'], points: 2 },
                    { text: "Richiedere che il software garantisca compatibilità con hardware datato per almeno 5 anni.", affects: ['Supply Chain', 'Compliance'], points: 2 },
                    { text: "Comunicare l'efficienza energetica del software come un vantaggio competitivo.", affects: ['Marketing', 'R&D'], points: 2 },
                    { text: "Aumentare la RAM sui server per far girare più velocemente il software attuale.", affects: [], points: 0 }
                ]
            },
             {
                title: "Dilemma 4: Strategia Cloud e Sovra-provisioning",
                description: "Il nostro utilizzo del cloud è cresciuto, ma sospettiamo di avere molte risorse sovra-dimensionate e inattive. Come affrontiamo il problema?",
                arguments: [
                    { text: "Implementare una policy di 'right-sizing' automatico e spegnimento delle risorse non utilizzate (lightswitch ops).", affects: ['IT/Infra', 'Supply Chain'], points: 2 },
                    { text: "Scegliere le region cloud in base alla loro Carbon Intensity e spostare i carichi di lavoro non critici (demand shifting).", affects: ['R&D', 'Compliance'], points: 2 },
                    { text: "Rendere pubblici i nostri sforzi di ottimizzazione cloud nel report di sostenibilità.", affects: ['Marketing', 'IT/Infra'], points: 2 },
                    { text: "Acquistare istanze cloud più grandi per garantire di non avere mai problemi di performance.", affects: [], points: 0 }
                ]
            }
        ],
        units: {
            'IT/Infra': { name: 'IT/Infrastruttura', convinced: false, description: 'Minimizzare costi operativi, mantenendo performance e stabilità.' },
            'R&D': { name: 'R&D Software', convinced: false, description: 'Innovare e rilasciare nuove funzionalità velocemente.' },
            'Supply Chain': { name: 'Supply Chain', convinced: false, description: 'Ottimizzare i costi e i tempi di approvvigionamento.' },
            'Marketing': { name: 'Marketing & PR', convinced: false, description: 'Costruire una forte reputazione del brand e attrarre clienti.' },
            'Compliance': { name: 'Compliance & Legal', convinced: false, description: 'Assicurare la conformità alle normative e ridurre i rischi legali.' }
        }
    };

    let attempts;
    const startScreen = document.getElementById('start-screen');
    const gameScreen = document.getElementById('game-screen');
    const endScreen = document.getElementById('end-screen');
    const startGameBtn = document.getElementById('start-game-btn');
    const restartGameBtn = document.getElementById('restart-game-btn');
    const nextDilemmaBtn = document.getElementById('next-dilemma-btn');
    const currentScoreEl = document.getElementById('current-score');

    function shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
    }

    startGameBtn.addEventListener('click', startGame);
    restartGameBtn.addEventListener('click', startGame);
    nextDilemmaBtn.addEventListener('click', nextDilemma);

    function startGame() {
        gameState.currentDilemmaIndex = 0;
        gameState.totalScore = 0;
        gameState.choices = [];
        Object.values(gameState.units).forEach(u => u.convinced = false);
        startScreen.classList.add('hidden');
        endScreen.classList.add('hidden');
        gameScreen.classList.remove('hidden');
        loadDilemma(gameState.currentDilemmaIndex);
    }

    function loadDilemma(index) {
        Object.values(gameState.units).forEach(u => u.convinced = false);
        const dilemma = gameState.dilemmas[index];
        attempts = 2;

        document.getElementById('dilemma-title').textContent = dilemma.title;
        document.getElementById('dilemma-description').textContent = dilemma.description;
        document.getElementById('attempts-left').textContent = attempts;
        currentScoreEl.textContent = gameState.totalScore;
        document.getElementById('progress-bar').style.width = '0%';
        document.getElementById('next-dilemma-container').classList.add('hidden');
        document.getElementById('feedback-message').classList.add('hidden');

        renderUnits();
        const shuffledArguments = [...dilemma.arguments];
        shuffleArray(shuffledArguments);
        renderArguments(shuffledArguments);
    }

    function renderUnits() {
        const container = document.getElementById('units-container');
        container.innerHTML = '';
        for (const unitKey in gameState.units) {
            const unit = gameState.units[unitKey];
            const card = document.createElement('div');
            card.className = `unit-card border-2 p-4 rounded-lg text-center ${unit.convinced ? 'convinced' : 'border-gray-300'}`;
            card.innerHTML = `<h4 class="font-bold text-lg">${unit.name}</h4><p class="text-sm text-gray-500 mt-1">${unit.description}</p><p class="mt-2 text-sm font-semibold">Stato: <span class="${unit.convinced ? 'text-green-600' : 'text-gray-600'}">${unit.convinced ? 'Convinto!' : 'Neutrale'}</span></p>`;
            container.appendChild(card);
        }
    }

    function renderArguments(args) {
        const container = document.getElementById('arguments-container');
        container.innerHTML = '';
        args.forEach(arg => {
            const button = document.createElement('button');
            button.className = 'argument-btn bg-white p-4 rounded-lg shadow hover:bg-gray-50 text-left border';
            button.innerHTML = `<p class="font-semibold">${arg.text}</p>`;
            button.onclick = (e) => selectArgument(arg, e.currentTarget);
            container.appendChild(button);
        });
    }

    function selectArgument(arg, button) {
        if (attempts <= 0) return;

        button.disabled = true;

        attempts--;
        document.getElementById('attempts-left').textContent = attempts;

        let convincedUnits = [];
        arg.affects.forEach(unitKey => {
            if (!gameState.units[unitKey].convinced) {
                gameState.units[unitKey].convinced = true;
                convincedUnits.push(gameState.units[unitKey].name);
            }
        });

        gameState.totalScore += arg.points * convincedUnits.length;
        currentScoreEl.textContent = gameState.totalScore;

        gameState.choices.push({
            dilemmaIndex: gameState.currentDilemmaIndex,
            argumentText: arg.text,
            convinced: convincedUnits,
            points: arg.points * convincedUnits.length
        });

        const feedback = document.getElementById('feedback-message');
        if (arg.points > 0 && convincedUnits.length > 0) {
            feedback.textContent = `Ottimo! Hai convinto: ${convincedUnits.join(', ')}.`;
            feedback.className = 'mt-6 text-center font-semibold p-3 rounded-lg bg-green-100 text-green-800';
        } else if (arg.points > 0 && convincedUnits.length === 0) {
            feedback.textContent = 'Questo argomento non ha convinto nessuno di nuovo, ma ha rafforzato la discussione.';
            feedback.className = 'mt-6 text-center font-semibold p-3 rounded-lg bg-yellow-100 text-yellow-800';
        } else {
             feedback.textContent = 'Questo argomento non ha convinto nessuno. Sembrava una buona idea, ma non ha centrato gli interessi delle business unit.';
            feedback.className = 'mt-6 text-center font-semibold p-3 rounded-lg bg-red-100 text-red-800';
        }
        feedback.classList.remove('hidden');

        renderUnits();
        updateProgress();

        if (Object.values(gameState.units).every(u => u.convinced) || attempts === 0) {
            endDilemma();
        }
    }

    function updateProgress() {
        const convincedCount = Object.values(gameState.units).filter(u => u.convinced).length;
        document.getElementById('progress-bar').style.width = `${(convincedCount / 5) * 100}%`;
    }

    function endDilemma() {
        document.querySelectorAll('#arguments-container button').forEach(button => button.disabled = true);
        const nextContainer = document.getElementById('next-dilemma-container');
        nextContainer.classList.remove('hidden');
        nextDilemmaBtn.textContent = (gameState.currentDilemmaIndex === gameState.dilemmas.length - 1) ? 'Vedi Risultato Finale' : 'Prossimo Dilemma';
    }

    function nextDilemma() {
        gameState.currentDilemmaIndex++;
        if (gameState.currentDilemmaIndex < gameState.dilemmas.length) {
            loadDilemma(gameState.currentDilemmaIndex);
        } else {
            showEndScreen();
        }
    }

    function showEndScreen() {
        gameScreen.classList.add('hidden');
        endScreen.classList.remove('hidden');
        document.getElementById('end-score').textContent = `Punteggio Sostenibilità Finale: ${gameState.totalScore}`;

        let title, summary;
        if (gameState.totalScore >= 32) {
            title = "Risultato Eccellente!";
            summary = "Hai guidato il team verso le scelte più sostenibili in ogni dilemma, bilanciando perfettamente innovazione, costi e responsabilità. La tua capacità di argomentare ha creato un consenso forte e un impatto positivo duraturo.";
        } else if (gameState.totalScore >= 20) {
            title = "Buon Risultato!";
            summary = "Hai ottenuto un buon compromesso, portando l'azienda verso un percorso di maggiore sostenibilità. Alcune decisioni sono state difficili, ma hai gettato le basi per un cambiamento culturale significativo. Riprova per vedere se riesci a raggiungere il risultato eccellente!";
        } else {
            title = "Margini di Miglioramento";
            summary = "Il percorso è stato complesso e non tutte le business unit hanno abbracciato pienamente la visione sostenibile. Questo risultato evidenzia l'importanza di una comunicazione mirata. Rigioca per affinare la tua strategia e convincere tutti!";
        }
        document.getElementById('end-title').textContent = title;
        document.getElementById('end-summary').textContent = summary;

        renderDilemmaSummary();
        setupShareLinks();
    }

    function renderDilemmaSummary() {
        const container = document.getElementById('dilemma-summary-container');
        container.innerHTML = '<h3 class="text-xl font-bold text-gray-800 mb-4 text-center">Riepilogo delle tue scelte</h3>';
        gameState.dilemmas.forEach((dilemma, index) => {
            const choicesForDilemma = gameState.choices.filter(c => c.dilemmaIndex === index);
            let choicesHtml = choicesForDilemma.map(choice =>
                `<li class="text-sm"><strong>Scelta:</strong> "${choice.argumentText}" - <span class="${choice.points > 0 ? 'text-green-600' : 'text-red-600'}">Punti: ${choice.points}</span></li>`
            ).join('');

            const explanation = getDilemmaExplanation(index);

            container.innerHTML += `
                <div class="bg-gray-100 p-4 rounded-lg">
                    <h4 class="font-bold text-gray-700">${dilemma.title}</h4>
                    <ul class="list-disc list-inside mt-2">${choicesHtml || '<li class="text-sm text-gray-500">Nessuna scelta efficace registrata.</li>'}</ul>
                    <p class="text-sm mt-2 text-gray-600 italic">${explanation}</p>
                </div>
            `;
        });
    }

    function getDilemmaExplanation(index) {
        const explanations = [
            "**Spiegazione:** Le scelte più efficaci qui sono quelle che legano la sostenibilità a metriche concrete (ISO 50001, PUE, CUE), che interessano direttamente IT, Compliance e R&D. La compensazione tramite alberi, sebbene positiva, è vista come un'azione di marketing scollegata dall'operatività (greenwashing).",
            "**Spiegazione:** La tracciabilità e il riuso/ricondizionamento sono azioni misurabili e concrete che impattano la Supply Chain e la Compliance. L'acquisto di crediti di carbonio è un'azione di compensazione, non di riduzione alla fonte, e quindi meno strategica per le operation.",
            "**Spiegazione:** Integrare le metriche nel processo di sviluppo (SCI) e garantire la longevità dell'hardware sono cambiamenti strutturali che convincono R&D e Compliance. Aumentare la RAM è una soluzione temporanea e inefficiente che non risolve il problema alla radice, ma anzi aumenta il consumo energetico.",
            "**Spiegazione:** Il right-sizing e il demand-shifting sono pratiche di FinOps/GreenOps che portano a risparmi misurabili e a una riduzione delle emissioni, convincendo IT, Supply Chain e R&D. Acquistare istanze più grandi è un anti-pattern che aumenta sprechi e costi nel lungo periodo."
        ];
        return explanations[index];
    }

    function setupShareLinks() {
        const score = gameState.totalScore;
        const text = encodeURIComponent(`Ho ottenuto un punteggio di ${score} nel Datacenter Dilemma di Kodama HQ! Metti alla prova le tue abilità di consulenza sulla sostenibilità IT.`);
        const url = encodeURIComponent(window.location.href);

        document.getElementById('share-twitter').href = `https://twitter.com/intent/tweet?text=${text}&url=${url}`;
        document.getElementById('share-linkedin').href = `https://www.linkedin.com/sharing/share-offsite/?text=${text}&url=${url}`;
        document.getElementById('share-email').href = `mailto:?subject=Ho provato il Datacenter Dilemma di Kodama HQ!&body=${text} ${url}`;
    }

    // --- LOGICA DEL QUESTIONARIO ---
    const quizForm = document.getElementById('quizForm');
    const resultsDiv = document.getElementById('results');
    const resultTitle = document.getElementById('resultTitle');
    const resultText = document.getElementById('resultText');
    const leadForm = document.getElementById('leadForm');
    const leadSuccess = document.getElementById('lead-success');

    quizForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const formData = new FormData(quizForm);
        let score = 0;

        for (let value of formData.values()) {
            score += parseInt(value);
        }

        let profileTitle = '';
        let fallbackText = '';

        if (score <= 8) {
            profileTitle = 'Profilo: Seme (Aspiring & Aware)';
            fallbackText = 'La vostra organizzazione è nelle fasi iniziali del percorso. C\'è un enorme potenziale di miglioramento, partendo dalla misurazione dell\'impronta attuale (Fase 1) per costruire una base solida. I primi passi possono portare a significativi risparmi e a una maggiore efficienza.';
        } else if (score <= 16) {
            profileTitle = 'Profilo: Albero (Acting & Awesome)';
            fallbackText = 'State già implementando pratiche sostenibili. L\'opportunità ora è di sistematizzare e scalare queste iniziative, integrandole pienamente nella cultura aziendale. Una Roadmap strategica (Fase 3) può aiutarvi a massimizzare l\'impatto.';
        } else {
            profileTitle = 'Profilo: Foresta (Inspiring)';
            fallbackText = 'Siete tra i leader della sostenibilità IT. La sfida è mantenere l\'eccellenza e innovare continuamente, esplorando pratiche avanzate come il Carbon-Aware Computing e diventando un punto di riferimento per il settore.';
        }

        resultTitle.textContent = profileTitle;
        resultText.innerHTML = `<p>${fallbackText}</p>`;
        resultsDiv.classList.remove('hidden');
        resultsDiv.scrollIntoView({ behavior: 'smooth' });
    });

    leadForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const email = document.getElementById('leadEmail').value;
        const subject = encodeURIComponent("Richiesta Report Sostenibilità IT - Kodama HQ");

        const formData = new FormData(quizForm);
        let body = "Ciao,\n\n Ecco i miei risultati all'Assessment Sostenibilità IT:\n\n";
        let score = 0;
        let i = 1;
        for (let [key, value] of formData.entries()) {
            score += parseInt(value);
            const select = document.querySelector(`select[name="${key}"]`);
            const question = select.previousElementSibling.textContent;
            const answerText = select.options[select.selectedIndex].text;
            body += `${i}. ${question}\nRisposta: ${answerText}\n\n`;
            i++;
        }

        let profileTitle = '';
         if (score <= 8) {
            profileTitle = 'Seme (Aspiring & Aware)';
        } else if (score <= 16) {
            profileTitle = 'Albero (Acting & Awesome)';
        } else {
            profileTitle = 'Foresta (Inspiring)';
        }
        body += `Profilo di Maturità Stimato: ${profileTitle}\n`;
        body += `Email del contatto: ${email}\n`;

        const bodyEncoded = encodeURIComponent(body);
        window.location.href = `mailto:info@kodamahq.it?subject=${subject}&body=${bodyEncoded}`;

        leadForm.classList.add('hidden');
        leadSuccess.classList.remove('hidden');
    });

    // --- LOGICA MENU MOBILE E HEADER FISSO ---
    const mainNav = document.getElementById('main-nav');
    const navBrand = document.getElementById('nav-brand');
    const mainTitle = document.getElementById('main-title');

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                navBrand.classList.add('opacity-0');
                navBrand.classList.remove('opacity-100');
            } else {
                navBrand.classList.remove('opacity-0');
                navBrand.classList.add('opacity-100');
            }
        });
    }, { threshold: 0.1 });

    if (mainTitle) {
        observer.observe(mainTitle);
    }

    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            mainNav.classList.add('scrolled');
        } else {
            mainNav.classList.remove('scrolled');
        }
    });
});
