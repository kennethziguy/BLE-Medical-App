import { cartoonyArray } from "./cartoonyList";

//https://www.youtube.com/watch?v=v4FFfxAOIEM&t=826s
const PERIOD = 0.003; //Defines the time interval the device collects data, unit is in seconds
NOTIFICATION_INTERVAL = 0.1; //Defines the time interval between device data broadcast in seconds
const SAMPLE_RATE =  1/PERIOD; //Sample rate = 1/PERIOD
const EXPECTED_VALUES_PER_NOTIFICATIONS = (NOTIFICATION_INTERVAL/PERIOD);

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
            console.log(result)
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
        console.log("detect: size",size)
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
    }
     ,
    highpassFilter (ecg = []){
     
        const M = 5;
        const N = 30;
        const winSize = 250;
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
            let highpassSignal = []
        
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
                highpassSignal.push(hp_sum)
    
    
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
            return highpassSignal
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
      
        for(let i = 0; i < y.length; i++){
            result.push((typeof y[i] === "number"? y[i] : 0) - (typeof y[i] === "number" ? x[i]:0) )
        }
      
    return result
    },
    addSignalYtoX(y = [],x = []){
        const result = []
      
          for(let i = 0; i < y.length; i++){
            result.push((typeof y[i] === "number"? y[i] : 0) + (typeof y[i] === "number" ? x[i]:0) )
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
    }
}