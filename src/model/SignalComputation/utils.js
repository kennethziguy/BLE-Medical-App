import { cartoonyArray } from "./cartoonyList";
import {max,mean,mod, std,median} from 'mathjs'
import slayer from "slayer"
import {NativeModules} from "react-native"

//https://www.youtube.com/watch?v=v4FFfxAOIEM&t=826s
const PERIOD = 0.003; //Defines the time interval the device collects data, unit is in seconds
NOTIFICATION_INTERVAL = 0.1; //Defines the time interval between device data broadcast in seconds
const SAMPLE_RATE =  1/PERIOD; //Sample rate = 1/PERIOD
const EXPECTED_VALUES_PER_NOTIFICATIONS = (NOTIFICATION_INTERVAL/PERIOD);

const getValue = (v)=>{
    return v  === undefined || v === NaN? 0:v; 
}

export function movingWindow(signal = [],size = 50){

    return signal.map((v,i)=>{
        var newValue = 0;
      for(let j = 1; j <= size; j++){
          newValue += signal[i - (size - j)]
      }
      return newValue/size
    })
}

export function  squaringFunction(signal = []){
    const signalDelta = signal.filter((v)=>typeof v === "number");

return  signalDelta.map((v)=>{
        return Math.pow(v,2)
    })
}

export function  derivativeOperator(signal = []){
    
    return signal.map((v,i)=>{
        return ( (2 * signal[i])  + getValue(signal[i - 1]) - getValue(signal[i - 3]) - getValue((2 * signal[i - 4])) )/8 
    })
}


     //===============High Pass Filter================================
    // M是Window size， 5 or 7是較好的選擇（取奇數） 
    // y1:前M個值(包括自己)加總除以M
    // y2:Group delay (M+1/2)
    export function highPass(sig0 = [], nsamp) { //nsamp: data數量
        const M = 5;
      let highPassResult  = new Array(nsamp);
       constant =  1/M;
  
      for(let i=0; i<sig0.length; i++) { //sig0: input data的array
          let y1 = 0;
          let y2 = 0;
  
          let y2_index = i-((M+1)/2);
          if(y2_index < 0) { //若小於0則array最後開始往回推
              y2_index = nsamp + y2_index;
          }
          y2 = sig0[y2_index];
  
          let y1_sum = 0;
          for(let j=i; j>i-M; j--) {
              let x_index = i - (i-j);
              if(x_index < 0) {
                  x_index = nsamp + x_index;
              }
              y1_sum += sig0[x_index];
          }
  
          y1 = constant * y1_sum; //constant = 1/M
          highPassResult[i] = y2 - y1; 
      }        
  
      return highPassResult;
  }
  //============Low pass filter==================
  //Non Linear
  //平方->加總
  export function  lowPass( sig0 = [],nsamp) {
      const lowPassResult = new Array(nsamp);
      const M = 5;
      for(let i=0; i<sig0.length; i++) {
          let sum = 0;
          if(i+M < sig0.length) {
              for(let j=i; j<i+M; j++) {
                  let current = sig0[j] * sig0[j]; //算平方
                  sum += current; //加總
              }
          }
          else if(i+M >= sig0.length) { //超過array
              let over = i+M - sig0.length; 
              for(let j=i; j<sig0.length; j++) {
                  let current = sig0[j] * sig0[j];
                  sum += current;
              }
              //怪怪的?? over應該<0
              for(let j=0; j<over; j++) {
                  let current = sig0[j] * sig0[j];
                  sum += current;
              }
          }
  
          lowPassResult[i] = sum;
      }
  
      return lowPassResult;
  
     }
    export function findQRSComplexes(preprocessedSignal = []){

        const resultantSignal = preprocessedSignal.map((v)=> v>0? v: 0) 
        let QRSBuffer = []
        let M_Val = max(resultantSignal.slice(0,300)) ;
        let SPK = 0.13 * M_Val;
        let NPK = 0.1 * SPK;
        let Threshold = (0.25 * SPK) + (0.75 * NPK);
        const foundPeaks =  slayer({minPeakDistance:54}).fromArray(resultantSignal).map((v)=>{
          return v.x
        })
      
        //Traverse spikes
          for(let i = 0; i < foundPeaks.length; i++){
           
            if(resultantSignal[foundPeaks[i]] > Threshold){
              SPK = resultantSignal[foundPeaks[i]]
              QRSBuffer.push(foundPeaks[i]);
            }else{
              NPK = resultantSignal[foundPeaks[i]];
      
            }
            Threshold = (0.25 * SPK) + (0.75 * NPK);
      
            if(Math.abs((foundPeaks[i] + 1) - (QRSBuffer[QRSBuffer.length - 1] + 1))  >= 250){
              SPK = 0.5 * SPK;
              Threshold = (0.25 * SPK) + (0.75 * NPK);
             i = foundPeaks.indexOf(QRSBuffer[QRSBuffer.length - 1] );
             continue;
             
            }
          }
      
          // const resultQRS = QRSBuffer.map((v,i)=>  Math.abs(v - QRSBuffer[i - 1])> 50? v: 0  )
        return QRSBuffer
      }

     //Reconstruct the signal by anhiliting non-qrs complexes
    function findPeaks(preprocessedsignal = []){
        const resultantSignal = preprocessedsignal.map((v)=> v>0? v: 0) 

        const QRSBuffer = findQRSComplexes(resultantSignal)
        //   const resultQRS = QRSBuffer.map((v,i)=>  Math.abs(v - QRSBuffer[i - 1])> 50? v: 0  )
         return resultantSignal.map((v,i)=>{
            return QRSBuffer.includes(i) && v !== 0? resultantSignal.length - 1 === i?0:1 : 0

         })
             
      
      }

      //Baseline correction 
      function slidingWindowFilter(signal=[]){ //Step!
        const fs = 1/0.003;
        const w = parseInt(((fs * 0.02).toFixed(0))) + parseInt(((fs * 0.02).toFixed(0)%2));
        let middleWindow = w/2;
        if(middleWindow%2 !== 0)middleWindow - 1
        // console.log("slidingWindowFilter: middleWindow",middleWindow)
    
        return signal.map((v,x)=>{
            let signalSum = 0;
           
            if( middleWindow <= v && v <= (signal.length - middleWindow) ){}
                for(let i = 1; i <= w;i++){
                    // console.log(" signal[x + i -middleWindow]", signal[x + i - middleWindow])
                    
                    // if(signal[x + i - middleWindow] === undefined)continue
    
                    signalSum += signal[ x + i - middleWindow]
                }
            
            // console.log("v - ((1/w) * signalSum)", (middleWindow * signalSum))
            return ((1/w) * signalSum) ;
        })
    
    }

    function baselineCorrection(signal = []){
        const fs = 1/0.003;
        // console.log("fs",fs)
        const w = parseInt(((fs * 0.5).toFixed(0))) + parseInt(((fs * 0.5).toFixed(0)%2));
        let middleWindow = w/2;
        if(middleWindow%2 !== 0)middleWindow - 1
    // console.log("baselineCorrection: middleWindow",middleWindow)
        return signal.map((v,x)=>{
            let signalSum = 0;
           
            if( middleWindow <= v && v <= (signal.length - middleWindow) ){}
                for(let i = 1; i <= w;i++){
                    // console.log(" signal[x + i -middleWindow]", signal[x + i - middleWindow])
                    
                    // if(signal[x + i - middleWindow] === undefined)continue
    
                    signalSum += signal[ x + i - middleWindow]
                }
            
            // console.log("v - ((1/w) * signalSum)", (middleWindow * signalSum))
            return v - ((1/w) * signalSum) ;
        })
    }
    
export const ECGUtils = {

    get_values_collected_at_time_x_in_string_batch:(batches,collectedInXSeconds = 5,dataCollectedInPeriod = 60)=>{
        let valuesInXSeconds = 0
        if(Array.isArray(batches) && typeof batches[0] === "string"){
            const result = [];

            batches.forEach((value)=>{
                const stringData =   value.split(",");
                if(stringData.length === 33){
                 stringData.forEach((d)=>{
                   result.push(parseInt(d))
                    })
                }
            })
            let notifications = batches.length;
            valuesInXSeconds = Math.round(((collectedInXSeconds/dataCollectedInPeriod) * notifications) * EXPECTED_VALUES_PER_NOTIFICATIONS) 
            console.log(`String Notifications:${notifications}, Value in Seconds: ${valuesInXSeconds}`)

        }else{
            throw new Error("This method only works with a string batch")
        }
        return valuesInXSeconds;
    },
    get_values_collected_at_time_x_in_number_batch:(batch = [],collectedInXSeconds = 5,dataCollectedInPeriod = 60)=>{
        let valuesInXSeconds = 0
        if(Array.isArray(batch) && typeof batch[0] === "number"){

            let notifications = batch.length/EXPECTED_VALUES_PER_NOTIFICATIONS;
            valuesInXSeconds = Math.round(((collectedInXSeconds/dataCollectedInPeriod) * notifications) * EXPECTED_VALUES_PER_NOTIFICATIONS) 
            console.log(`Number Notifications:${notifications}, Value in Seconds: ${valuesInXSeconds}`)

        }else{
            throw new Error("This method only works with a number batch")
        }
        return valuesInXSeconds;
    },
    detect (ecg = [],size = Math.ceil(SAMPLE_RATE/2) ){
        const M = 5;
    const N = 33;
    const winSize = size;
    const HP_CONSTANT = 1/M;
    
            // circular buffer for input ecg signal
                // we need to keep a history of M + 1 samples for HP filter
        let ecg_circ_buff = new Array(M + 1);
        let  ecg_circ_WR_idx = 0;
        let ecg_circ_RD_idx = 0;
    
        // circular buffer for input ecg signal
        // we need to keep a history of N+1 samples for LP filter
        let  hp_circ_buff = new Array(N+1);
        let hp_circ_WR_idx = 0;
        let hp_circ_RD_idx = 0;
        
        // LP filter outputs a single point for every input point
        // This goes straight to adaptive filtering for eval
        let next_eval_pt = 0;
    
        // output 
        let QRS = new Array(ecg.length);
    
        // running sums for HP and LP filters, values shifted in FILO
        let hp_sum = 0;
        let lp_sum = 0;
    
        // parameters for adaptive thresholding
        let treshold = 0;
        let triggered = false;
        let trig_time = 0;
        let win_max = 0;
        let win_idx = 0;
            
        for(var i = 0; i < ecg.length; i++){
            ecg_circ_buff[ecg_circ_WR_idx++] = ecg[i];
            ecg_circ_WR_idx %= (M+1);
            
            /* High pass filtering */
            if(i < M){
                // first fill buffer with enough points for HP filter
                hp_sum += ecg_circ_buff[ecg_circ_RD_idx];
                hp_circ_buff[hp_circ_WR_idx] = 0;
            }
            else{
                hp_sum += ecg_circ_buff[ecg_circ_RD_idx];
                
                let tmp = ecg_circ_RD_idx - M;
                if(tmp < 0){
                    tmp += M + 1;
                }
                hp_sum -= ecg_circ_buff[tmp];
                
                let y1 = 0;
                let y2 = 0;
    
                tmp = (ecg_circ_RD_idx - ((M+1)/2));
                if(tmp < 0){
                    tmp += M + 1;
                }
                y2 = ecg_circ_buff[tmp];
    
                y1 = HP_CONSTANT * hp_sum; 
                
                hp_circ_buff[hp_circ_WR_idx] = y2 - y1;
            }
            
            ecg_circ_RD_idx++;
            ecg_circ_RD_idx %= (M+1);
            
            hp_circ_WR_idx++;
            hp_circ_WR_idx %= (N+1);
                
            /* Low pass filtering */
            
            // shift in new sample from high pass filter
            lp_sum += hp_circ_buff[hp_circ_RD_idx] * hp_circ_buff[hp_circ_RD_idx];
            
            if(i < N){
                // first fill buffer with enough points for LP filter
                next_eval_pt = 0;
                
            }
            else{
                // shift out oldest data point
                let tmp = hp_circ_RD_idx - N;
                if(tmp < 0){
                    tmp += N+1;
                }					
                lp_sum -= hp_circ_buff[tmp] * hp_circ_buff[tmp];
                
                next_eval_pt = lp_sum;
            }
            
            hp_circ_RD_idx++;
            hp_circ_RD_idx %= (N+1);
            
            /* Adapative thresholding beat detection */
            // set initial threshold				
            if(i < winSize) {
                if(next_eval_pt > treshold) {
                    treshold = next_eval_pt;
                }
            }
        
            // check if detection hold off period has passed
            if(triggered){
                trig_time++;
            
                if(trig_time >= 100){
                    triggered = false;
                    trig_time = 0;
                }
            }
    
            // find if we have a new max
            if(next_eval_pt > win_max) win_max = next_eval_pt;
    
            // find if we are above adaptive threshold
            if(next_eval_pt > treshold && !triggered) {
                QRS[i] = 1;
    
                triggered = true;
            }
            else {
                QRS[i] = 0;
            }
            
            // adjust adaptive threshold using max of signal found 
            // in previous window            
            if(++win_idx > winSize){
                // weighting factor for determining the contribution of
                // the current peak value to the threshold adjustment
                let gamma = 0.175;
                
                // forgetting factor - 
                // rate at which we forget old observations
                let alpha = 0.01 + (Math.random() * ((0.1 - 0.01)));
                
                treshold = alpha * gamma * win_max + (1 - alpha) * treshold;
        
                // reset current window ind
                win_idx = 0;
                win_max = -10000000;
            }
        }
        return QRS	
    },
    
     normalize(list = []) {
        var minMax = list.reduce((acc, value) => {
           if (value < acc.min) {
              acc.min = value;
           }
     
           if (value > acc.max) {
              acc.max = value;
           }
     
           return acc;
        }, {min: Number.POSITIVE_INFINITY, max: Number.NEGATIVE_INFINITY});
     
        return list.map(value => {
           // Verify that you're not about to divide by zero
           if (minMax.max === minMax.min) {
              return 1 / list.length
           }
     
           var diff = minMax.max - minMax.min;
           return (value - minMax.min) / diff;
        });
     },
     detectCartoony (ecg = [],size = Math.ceil(SAMPLE_RATE/2) ){
        const M = 5;
    const N = 33;
    const winSize = size;
    const HP_CONSTANT = 1/M;
    
            // circular buffer for input ecg signal
                // we need to keep a history of M + 1 samples for HP filter
        let ecg_circ_buff = new Array(M + 1);
        let  ecg_circ_WR_idx = 0;
        let ecg_circ_RD_idx = 0;
    
        // circular buffer for input ecg signal
        // we need to keep a history of N+1 samples for LP filter
        let  hp_circ_buff = new Array(N+1);
        let hp_circ_WR_idx = 0;
        let hp_circ_RD_idx = 0;
        
        // LP filter outputs a single point for every input point
        // This goes straight to adaptive filtering for eval
        let next_eval_pt = 0;
    
        // output 
        let QRS = new Array(ecg.length);
        let cartoonyList = []
    
        // running sums for HP and LP filters, values shifted in FILO
        let hp_sum = 0;
        let lp_sum = 0;
    
        // parameters for adaptive thresholding
        let treshold = 0;
        let triggered = false;
        let trig_time = 0;
        let win_max = 0;
        let win_idx = 0;
            
        for(var i = 0; i < ecg.length; i++){
            ecg_circ_buff[ecg_circ_WR_idx++] = ecg[i];
            ecg_circ_WR_idx %= (M+1);
            
            /* High pass filtering */
            if(i < M){
                // first fill buffer with enough points for HP filter
                hp_sum += ecg_circ_buff[ecg_circ_RD_idx];
                hp_circ_buff[hp_circ_WR_idx] = 0;
            }
            else{
                hp_sum += ecg_circ_buff[ecg_circ_RD_idx];
                
                let tmp = ecg_circ_RD_idx - M;
                if(tmp < 0){
                    tmp += M + 1;
                }
                hp_sum -= ecg_circ_buff[tmp];
                
                let y1 = 0;
                let y2 = 0;
    
                tmp = (ecg_circ_RD_idx - ((M+1)/2));
                if(tmp < 0){
                    tmp += M + 1;
                }
                y2 = ecg_circ_buff[tmp];
    
                y1 = HP_CONSTANT * hp_sum; 
                
                hp_circ_buff[hp_circ_WR_idx] = y2 - y1;
            }
            
            ecg_circ_RD_idx++;
            ecg_circ_RD_idx %= (M+1);
            
            hp_circ_WR_idx++;
            hp_circ_WR_idx %= (N+1);
                
            /* Low pass filtering */
            
            // shift in new sample from high pass filter
            lp_sum += hp_circ_buff[hp_circ_RD_idx] * hp_circ_buff[hp_circ_RD_idx];
            
            if(i < N){
                // first fill buffer with enough points for LP filter
                next_eval_pt = 0;
                
            }
            else{
                // shift out oldest data point
                let tmp = hp_circ_RD_idx - N;
                if(tmp < 0){
                    tmp += N+1;
                }					
                lp_sum -= hp_circ_buff[tmp] * hp_circ_buff[tmp];
                
                next_eval_pt = lp_sum;
            }
            
            hp_circ_RD_idx++;
            hp_circ_RD_idx %= (N+1);
            
            /* Adapative thresholding beat detection */
            // set initial threshold				
            if(i < winSize) {
                if(next_eval_pt > treshold) {
                    treshold = next_eval_pt;
                }
            }
        
            // check if detection hold off period has passed
            if(triggered){
                trig_time++;
            
                if(trig_time >= 100){
                    triggered = false;
                    trig_time = 0;
                }
            }
    
            // find if we have a new max
            if(next_eval_pt > win_max) win_max = next_eval_pt;
    
            // find if we are above adaptive threshold
            if(next_eval_pt > treshold && !triggered) {
                QRS[i] = 1;
                cartoonyList.push(...cartoonyArray)

                triggered = true;
            }
            else {
                QRS[i] = 0;
            }
            
            // adjust adaptive threshold using max of signal found 
            // in previous window            
            if(++win_idx > winSize){
                // weighting factor for determining the contribution of
                // the current peak value to the threshold adjustment
                let gamma = 0.175;
                
                // forgetting factor - 
                // rate at which we forget old observations
                let alpha = 0.01 + (Math.random() * ((0.1 - 0.01)));
                
                treshold = alpha * gamma * win_max + (1 - alpha) * treshold;
        
                // reset current window ind
                win_idx = 0;
                win_max = -10000000;
            }
        }
        return cartoonyList	
    },
    apply_median_filter(signal = [],windSize){
        const result = [];
        let currentWindowSize = windSize;
        for(let i = 0; i < signal.length; i++){
            result.push(median(signal.slice(i,currentWindowSize)));
            currentWindowSize++;
        }
       return result;
    },
    subtractSignalXFromY(y = [],x = []){
        const result = []

         //Make the longest array to be the length of the loop
    const length = y.length === x.length? y.length : (y.length > x.length ? y.length : x.length );

    for(let i = 0; i < length; i++){
        result.push((typeof y[i] === "number" && !isNaN(y[i]) ? y[i] : 0) - (typeof x[i] === "number" && !isNaN(x[i]) ? x[i]:0) )
    }
    return result
    },
    addSignalYtoX(y = [],x = []){
        const result = []
      
          for(let i = 0; i < y.length; i++){
            result.push((typeof y[i] === "number" && !isNaN(y[i]) ? y[i] : 0) + (typeof x[i] === "number" && !isNaN(x[i]) ? x[i]:0) )
        }
          
        
    return result
    },
     normalizeTominAndmax(signal = [], max = 0, min = 0) { 
    
        const mean = 0;
        const stdData = std(signal);
    
        // return signal.map((v,i)=>{
        //     return (v - min) / (max - min)
        // });
        return signal.map((v,i)=>{
            return (v - mean)/stdData
        });
     },
      convolve : (vec1, vec2) => {
        if (vec1.length === 0 || vec2.length === 0) {
          throw new Error("Vectors can not be empty!");
        }
        const volume = vec1;
        const kernel = vec2;
        let displacement = 0;
        const convVec = [];
      
        for (let i = 0; i < volume.length; i++) {
          for (let j = 0; j < kernel.length; j++) {
            if (displacement + j !== convVec.length) {
              convVec[displacement + j] =
                convVec[displacement + j] + volume[i] * kernel[j];
            } else {
              convVec.push(volume[i] * kernel[j]);
            }
          }
          displacement++;
        }
      
        return convVec;
      },
    
      estimate_hz: (start_time,end_time,n_vals)=>{
        n_seconds = (end_time - start_time)/1000;
        ehz = n_vals/n_seconds;
        console.log(`n_seconds ${n_seconds},n_vals ${n_vals}, ehz ${ehz}`);
        return ehz;
    },
    calculateHR(distanceBtwRR){
        const number = (60 * 333.333)/distanceBtwRR;
        return number.toFixed(0)
      },
    calculateHRV(RPeaks){
        try{
            if(RPeaks.length >=2){
                const intervalList = [];
                RPeaks.map((currentPeak,position,array)=>{
                    const nextPeak = array[position + 1];
                    
        
                    if(nextPeak !== undefined){
                        const difference = Math.abs(nextPeak - currentPeak);
                        const squared = Math.pow(difference,2)
                        intervalList.push( squared);
                    }
                })
    
                return Math.sqrt(mean(intervalList)).toFixed(0)
            }
               
        }catch(err){
            return -1
        }
        return -1
    },
   
    detectQRS(signal = []){
          
        const result = movingWindow(squaringFunction(derivativeOperator(highPass(lowPass(signal.filter((v)=>v<4000))))),30);

        const peaksResults = findPeaks(result)

        return peaksResults
      },
  removeBaselineWander(signal =[]){
    return baselineCorrection(slidingWindowFilter(signal))
  },
   mediumFilter(signal = []){
    const {FiltersManager} = NativeModules;
    const {mediumFilter} = FiltersManager
    // console.log('original',signal)
    let t0 =  performance.now()
    FiltersManager.mediumFilter(signal,(data )=>{
        let result = []
        if(typeof data === "string"){
            const array = data.replace("[","").replace("]","").split(",")
            result = array.map((v)=>{
                return parseFloat(v)
            })
        }else if(Array.isArray(data)){
            result = data
        }
        console.log('array',result )

        // console.log('num',result.length )
        // return r
    })
    let t1 =  performance.now()
    // let t0 =  performance.now()
    // const result =  signal.map((v,i)=>{
    //    const range =  signal.slice(i - 10,i + 10)
    //    try{
    //         const mediumValue = median(range);
  
    //         return signal[i] - mediumValue
    //    }catch(err){
    //         return NaN
    //    }
    //  })
    // let t1 =  performance.now()
    console.log('Time taken to execute add function:'+ (t1-t0) +' milliseconds on ' + signal.length + ' data points');

    return []
  },
  liveMediumFilter(signal = [],callback){

    const {FiltersManager} = NativeModules;
    FiltersManager.mediumFilter(signal,(data )=>{
        let result = []
        if(typeof data === "string"){
            const array = data.replace("[","").replace("]","").split(",")
            result = array.map((v)=>{
                return parseFloat(v)
            })
        }else if(Array.isArray(data)){
            result = data
        }
        callback(signal)

    })
  }
    
}