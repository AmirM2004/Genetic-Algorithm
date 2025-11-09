let synth = new Tone.PolySynth().toDestination();
const notespace = 0.5
const targetSequence = [60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71] ;

class GeneticAlgorithm {
    
    constructor(targetSequence, populationSize, generations, mutationRate) {
        this.targetSequence = targetSequence;
        this.populationSize = populationSize;
        this.generations = generations;
        this.mutationRate = mutationRate;
        this.population = []; 
        this.bestSequence = null; // ⭐
        this.bestFitness = Infinity; // ⭐
        this.isRunning = false;
        this.fitnessHistory = [];
        this.targetSequence = targetSequence;
    }

    initializePopulation() {

        for (let i = 0; i < this.populationSize; i++) {

            const array_shuffle = [...this.targetSequence] // [60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71] در حالت اولیه

            for (let m = array_shuffle.length - 1; m > 0; m--) {
                const j = Math.floor(Math.random() * (m + 1)); // کوچک ترین عدد صحیح نزدیک به عدد تولید شده میسازه
                [array_shuffle[m], array_shuffle[j]] = [array_shuffle[j], array_shuffle[m]]; // جابجایی عناصر
            }

            this.population.push(array_shuffle); // [63, 62, 70, 66, 61, 68, 71, 64, 60, 67, 65, 69] مثلا
        }
        // console.log(this.population)
    }

    calculateFitness(sequence) {
        let fitness = 0;
        for (let i = 0; i < sequence.length; i++) {
            fitness += Math.abs(sequence[i] - this.targetSequence[i]); // قدر مطلق فاصله هر ارایه 
        }
        return fitness;
    }

    selectParents() {
        const fitnessScores = this.population.map(seq => 1 / this.calculateFitness(seq)); //  هست به اضای تمامی  عناصر جمعیت فیتنس رو حساب میکنه
        const totalFitness = fitnessScores.reduce((a, b) => a + b, 0); // مجموع تمام مقادیر 
        const normalizedFitness = fitnessScores.map(score => score / totalFitness); // نرمال سازی
        
        const selectOne = () => {
            let r = Math.random();
            let sum = 0;
            for (let i = 0; i < normalizedFitness.length; i++) {
                sum += normalizedFitness[i];
                if (r <= sum) return this.population[i];
            }
            return this.population[this.population.length - 1];
        };

        return [selectOne(), selectOne()]; // به صورت رندوم یک عدد انتخاب میکنیم اگه مجموع نرمال سازی از عنصر صفرم  ازین عدد بزرگ تر شد اون والد رو انتخاب میکنیم
    }

    mutate(sequence) {
        if (Math.random() < this.mutationRate) { // دو تا عنصر رندوم رو با هم عوض میکنیم
            const i = Math.floor(Math.random() * sequence.length);
            const j = Math.floor(Math.random() * sequence.length);
            [sequence[i], sequence[j]] = [sequence[j], sequence[i]];
        }
        return sequence;
    }

    crossover(parent1, parent2) { 


        // اینقدر برسی میکنیم تا نقطه دوم از اول بزرگ تر بشه

        let correct_pints = false

        let point1 = 0
        let point2 = 0

        while(!correct_pints){
            point1 = Math.floor(Math.random() * parent1.length);
            point2 = Math.floor(Math.random() * parent1.length);

            if (point1 < point2) {
                correct_pints = true
            }
        }

        const method = Math.random(); // به صورت تصادفی ولی  با احتمالات متفاوت یکی از کراس اور ها باید انتخاب بشه
 
        if (method < 0.2) {
            return this.onePointCrossover(parent1, parent2 , point1);
        } else if (method < 0.4) {
            return this.twoPointCrossover(parent1, parent2 , point1 , point2);
        } else {
            return this.pmxCrossover(parent1, parent2 , point1 , point2);
        }
    }


    onePointCrossover(parent1, parent2 , point1) {
        const child = [...parent1.slice(0, point1), ...parent2.filter(v => !parent1.slice(0, point1).includes(v))];
        return child;
    };
    
    twoPointCrossover(parent1, parent2 , point1 , point2){
        const segment = parent1.slice(point1, point2 + 1);
        const child = parent2.filter(v => !segment.includes(v));
        return [...child.slice(0, point1), ...segment, ...child.slice(point1)];
    };

    pmxCrossover(parent1, parent2 , point1 , point2) {

        const child = new Array(parent1.length).fill(null);
    
        for (let i = point1; i <= point2; i++) {
            child[i] = parent1[i]
        };
    
        parent2.forEach((x, index) => {
            if (index < point1 || index > point2) { // بین دو نقطه نبود
                while (child.includes(x)) { // تا زمانی که این عنصر داخل فرزند باشد تکرار میشه
                    x = parent2[parent1.indexOf(x)]
                };
                child[index] = x;
            }
        });
    
        return child;
    }

    async solve() {

        this.isRunning = true;
        this.initializePopulation(); // تنظیم مقادیر اولیه
        
        document.getElementById('generationTable').innerHTML = ''; // ریستارت مقادیر جدول

        for (let gen = 0; gen < this.generations && this.isRunning; gen++) { // به اضای تعداد نسل های تعریف شده باید اجرا شود

            const newPopulation = []; // جمعیت هر نسل  جدید از اول صفره
            
            let generation_best = this.population[0]; //  فرض میکنیم بهترین نسل همین عنصر صفر جمعیت اولیه هست 
            let generation_best_fitness = this.calculateFitness(generation_best); // فیتنسش رو محاسبه میکنیم
            
            while (newPopulation.length < this.populationSize) {
                const [parent1, parent2] = this.selectParents(); // انتخاب والدین
                let child = this.crossover(parent1, parent2); // تولید فرزند به صورت تصادفی با یکی از 3 کراس اوور
                child = this.mutate(child); // میوتیشن روی فرزند
                newPopulation.push(child); // فرزند جدید  به نسل جدید اضافه بشه
                
                const fitness = this.calculateFitness(child);
                if (fitness < generation_best_fitness) { // اگه فیتنس فرزند جدید بهتر بود بیا به عنوان بهترین  در این نسل در نظر بگیر
                    generation_best = child;
                    generation_best_fitness = fitness;
                }
            }

            this.fitnessHistory.push(generation_best_fitness); // در نهایت بهترین فرزند این نسل رو ذخیره میکنیم

            this.updateChart();  // آپدیت کردن چارت با این مقادیر

            this.population = newPopulation; // جایگزین این جمعیت با جمعیت قبلی
            
            if (generation_best_fitness < this.bestFitness) { // برسی میکنیم آیا ای جمعیت فیتنسش از فیتنس کل بهتره ؟
                this.bestFitness = generation_best_fitness;
                this.bestSequence = [...generation_best];
            }
            
            // const output = `best fitness = ${generation_best_fitness}`;
            // this.updateUI(output, generation_best, gen + 1); 
            this.updateUI(generation_best_fitness, generation_best, gen + 1);// آپدیت جدول
            await new Promise(resolve => setTimeout(resolve, 40)); // با یک سرعتی جدول آپدیت بشه
        }
        
        this.isRunning = false;
        // const finalMessage = `best fitness = ${this.bestFitness}`;
        this.updateUI(this.bestFitness, this.bestSequence);
        // this.updateUI(finalMessage, this.bestSequence);
        return this.bestSequence;
    }

    // کد های زیر تاثیری روی الگوریتم نداره صرفا نمایش و اجرا اون در فرانت هست

    updateChart() {

        const ctx = document.getElementById('fitnessChart');

        if (!ctx) return;  // اگر fitnessChart  وجود نداشت متوقف بشه این تابع
        
        const length = this.fitnessHistory.length;
        const labels = []
        for (let i = 1 ; i < length + 1 ; i++){
            labels.push(i)
        }
        if (!this.chart) { // اگه نمودار از قبل وجود نداشت باید جدید بسازیم
            
            this.chart = new Chart(ctx, {
                type: 'line',
                data: {
                    labels: labels,
                    datasets: [{
                        label: 'Best Fitness',
                        data: this.fitnessHistory,
                        borderColor: 'rgb(75, 192, 192)',
                        tension: 0.1
                    }]
                },
                options: {
                    responsive: true,
                    scales: {
                        y: {
                            beginAtZero: true
                        }
                    }
                }
            });
        } else {
            this.chart.data.labels = labels;
            this.chart.data.datasets[0].data = this.fitnessHistory;
            this.chart.update();
        }
    }

    async playSequence(sequence) {
        try {
            if (!this.audioContext) {
                this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
                await this.audioContext.resume();
            }
            
            if (this.audioContext.state === 'suspended') {
                await this.audioContext.resume();
            }
            
            await Tone.start();
            const now = Tone.now();
            sequence.forEach((note, i) => {
                synth.triggerAttackRelease(Tone.Frequency(note, "midi"), "8n", now + i * notespace);
            });
        } catch (error) {
            console.error('Error playing sequence:', error);
        }
    }
    
    updateUI(fitness, sequence, generation = null) {
    const table = document.getElementById('generationTable');
    const row = table.insertRow();
    
    if (generation === this.generations) {
        const targetRow = table.insertRow();
        const targetGenCell = targetRow.insertCell();
        targetGenCell.textContent = 'Target Sequence';
        
        const targetFitnessCell = targetRow.insertCell();
        targetFitnessCell.textContent = '0';
        
        const targetSeqCell = targetRow.insertCell();
        targetSeqCell.textContent = `[${this.targetSequence.join(', ')}]`;
        
        const targetPlayCell = targetRow.insertCell();
        const targetPlayButton = document.createElement('button');
        targetPlayButton.textContent = '▶ Play';
        targetPlayButton.className = 'play-btn target-btn';
        targetPlayButton.onclick = async () => {
            await this.playSequence(this.targetSequence);
        };
        targetPlayCell.appendChild(targetPlayButton);
    }

    const genCell = row.insertCell();
    genCell.textContent = generation === null ? 'Final Result' : `Generation ${generation}`;
    
    const fitnessCell = row.insertCell();
    fitnessCell.textContent = fitness;
    
    const seqCell = row.insertCell();
    seqCell.textContent = `[${sequence.join(', ')}]`;
    
    const playCell = row.insertCell();
    const playButton = document.createElement('button');
    playButton.textContent = '▶ Play';
    playButton.className = 'play-btn';
    playButton.onclick = async () => {
        await this.playSequence(sequence);
    };
    playCell.appendChild(playButton);
}       
}

document.addEventListener('DOMContentLoaded', () => {
    const startButton = document.getElementById('startButton');
    let ga = null;

    startButton.addEventListener('click', async () => {
        const populationSize = parseInt(document.getElementById('populationSize').value); // دریافت مقادیر از روی فرم
        const generations = parseInt(document.getElementById('generations').value);
        const mutationRate = parseFloat(document.getElementById('mutationRate').value);

        startButton.disabled = true; // از کار انداختن دکمه تا دوباره درخواست نفرسته
        
        ga = new GeneticAlgorithm(targetSequence, populationSize, generations, mutationRate); // ساخت یک نمونه جدید ازین کلاس با مقادیر دریافت شده
        await ga.solve();
        
        startButton.disabled = false;
    });
});