// HR: https://www.ems1.com/ems-products/education/videos/how-to-calculate-heart-rate-with-6-second-ecg-strip-e5SGTAEswdiADRnT/ 
// https://i.stack.imgur.com/qRWoV.png
// https://stackoverflow.com/questions/22583391/peak-signal-detection-in-realtime-timeseries-data/22640362#22640362
// HRV: https://imotions.com/blog/heart-rate-variability/

//High Blood Pressure: https://www.omnicalculator.com/health/mean-arterial-pressure#:~:text=To%20calculate%20the%20MAP%2C%20you,%2C%20and%20DBP%20%3D%2080%20mmHg.
// https://www.youtube.com/watch?v=XiVpku0vjLU
//https://www.ncbi.nlm.nih.gov/books/NBK268/
//https://www.hypertension.qc.ca/gestion/calcul_moyenne_en.pdf
//https://github.com/jeya-maria-jose/Cuff_less_BP_Prediction
//http://www.scielo.org.co/scielo.php?script=sci_arttext&pid=S1909-36672014000200002
//https://journals.sagepub.com/doi/pdf/10.1177/1687814016653689
//https://stackoverflow.com/questions/18929108/peak-finding-algorithm
//https://medium.com/@louis.raymond/peak-finding-problems-and-algorithm-efficiency-9da6a2c817c9
//https://terpconnect.umd.edu/~toh/spectrum/PeakFindingandMeasurement.htm

//Peak algorithms
//https://www.geeksforgeeks.org/find-a-peak-in-a-given-array/
//https://medium.com/@rabin_gaire/algorithmic-thinking-peak-finding-ad6f7415d154
//https://www.youtube.com/watch?v=HtSuA80QTyo
//https://courses.csail.mit.edu/6.006/fall10/lectures/lec02.pdf
//https://www.researchgate.net/publication/266631197_Peak_Searching_Algorithms_and_Applications


//Filters
//https://github.com/noffle/goertzel
//http://composerprogrammer.com/research/MMLLfinal.pdf

//R peaks detection algorithms
//https://www.sciencedirect.com/science/article/pii/S2212017312004227
//https://www.hindawi.com/journals/jhe/2017/4901017/
//https://link.springer.com/chapter/10.1007/978-3-540-69139-6_57
//https://link.springer.com/article/10.1007/s10470-019-01556-1
//https://www.nature.com/articles/s41598-020-77745-0
import { ceil, mean} from 'mathjs';
import { Slayer } from 'slayer';
import wavelet from 'discrete-wavelets'
const slayer = require("slayer")

const NoTimerSet = -1;
const TimerBegan = 0;
const TimerEnded = 1;

export class ECGToolBoxCalculator{
    #rawSignal
    #HR
    #HRV
    #threeSecond_raw_signal
    #sixSecond_raw_signal
    #sixSecondtimer
    #threeSecondtimer
    #rate

    constructor(){
        this.#sixSecondtimer = NoTimerSet;
        this.#threeSecondtimer = NoTimerSet;
        this.#HR = 0;
        this.#HRV = 0;
        this.#rawSignal = [];
        this.#threeSecond_raw_signal = [];
        this.#sixSecond_raw_signal = []
        this.#rate = []
    }

    collectRawSignal(raw_signal = []){
        this.#rate.push(raw_signal.length);

        if(this.#threeSecond_raw_signal.length === 0){
            this.#threeSecondtimer = TimerBegan
            setTimeout(()=>this.#threeSecondtimer = TimerEnded,6000)
            
        }
       
        // console.log("this.#rate",this.#rate )
        if(this.#threeSecondtimer === TimerEnded){            
            this.#threeSecondtimer = NoTimerSet;
            this.#threeSecond_raw_signal.push(...raw_signal);
            // console.log("this.#threeSecond_raw_signal",this.#threeSecond_raw_signal )
            // console.log("this.#threeSecond_raw_signal length",this.#threeSecond_raw_signal.length )
            this.get_R_peaks(this.#threeSecond_raw_signal)
            this.#threeSecond_raw_signal.length = 0;
            this.#sixSecond_raw_signal.length = 0;
            this.#rate.length = 0;

        }else{
            this.#threeSecond_raw_signal.push(...raw_signal);
        }
        
    }


    detectPeaks(data, delta){

        var peaks = [],
        valleys = [];
    
        var min = Infinity,
        max = -Infinity,
        minPosition = Number.NaN,
        maxPosition = Number.NaN;
    
        var lookForMax = true;
    
        var current;
        for(var i=0; i < data.length; i++){
            current = data[i];
            if (current > max){
                max = current;
                maxPosition = i;
            }
            if (current < min){
                min = current;
                minPosition = i;
            }
    
            if (lookForMax){
                if (current < max - delta){
                    peaks.push({ "position" : maxPosition, "value" : max});
                    min = current;
                    minPosition = i;
                    lookForMax = false;
                }
            }
            else {
                if (current > min + delta) {
                    valleys.push({"position" : minPosition, "value" : min});
                    max = current;
                    maxPosition = i;
                    lookForMax = true;
                }
            }
        }
        return {"peaks" : peaks, "valleys" : valleys};
    }

    get_R_peaks(signal = []){
        slayer({minPeakDistance :ceil(mean(this.#rate))}).fromArray(this.performDiscreteWaveletTransform(signal)).then(spikes => {
            let R_peaks = []
            spikes.forEach((value)=>{
                R_peaks.push(value.y)
            })
            //Filter out the data
            R_peaks = R_peaks.filter((v)=>{return v > 600 && v < 4000})
            
            this.updateHR(R_peaks)
            this.updateHRV(R_peaks)
        //   console.log("spikes",spikes  )
        //   console.log('signal number',spikes.length)
         
        })   
       
    }

    updateHR(RPeaks = []){
        if(RPeaks.length > 0){
            this.#HR = RPeaks.length * 10; 
        }
    }

    updateHRV(RPeaks = []){
     if(RPeaks.length > 0){
        const intervalList = [];
        RPeaks.map((currentPeak,position,array)=>{
            const nextPeak = array[position + 1];
            

            if(nextPeak !== undefined){
                intervalList.push(Math.abs(currentPeak - nextPeak))
            }
        })

        const innerInterval = [] //Stores a list of (RR Interval i - RR Interval i+1)²
        intervalList.map((currentInterval,position,array)=>{
            const nextInterval = array[position + 1];
            

            if(nextInterval !== undefined){
                innerInterval.push(Math.pow(currentInterval - nextInterval,2))
            }
        })

        this.#HRV = RPeaks.length < 2? 0:Math.round(Math.sqrt(mean(innerInterval))); //RMSSD result
     }
    }
    performDiscreteWaveletTransform(signal = []){
        let coeffs = wavelet.wavedec(signal, 'D4')
        const coes = []
        //reconstruct the n-1 coeff ( realized it clears the signal a lot)
            for(let i = 0; i < coeffs.length - 1; i++ ){
            coes.push(coeffs[i])
            }
        return wavelet.waverec(coes,'D4' );
    }

    getHeartRate(){
        return this.#HR;
    }

    getHeartRateVariability(){
        return this.#HRV;
    }
}