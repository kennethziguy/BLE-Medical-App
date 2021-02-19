import {min,max, re} from 'mathjs';
import { Dimensions,Alert } from 'react-native';
import  {ECG} from '../GraphUtils/ECG';
import {RunningNormer} from '../BLEUtils/RunningNormer';
import {FilterECG} from '../ECGUtils/ECGFilters'
import {dft,fft,util,fftInPlace} from 'fft-js'
import {BLESampleRate} from '../BLEUtils/BLESampleRate'

// This constant makes sure that values fall within the range 
//of values of the graph
const RANGE = 1e-100; 

//ECG_FREQUENCY ~200HZ
const ECG_FREQUENCY = 200;


//Timer constants
const NoTimerSet = -1;
const TimerBegan = 0;
const TimerEnded = 1;
const NormalizationPoint = 2000;
export class GraphPlotter{
    
    constructor(){
        this.time = 0;
        this.recentEcgIndex = -1;//no value in the array
        this.rawECGDataList = [];
        this.ECGTimeDislayValues =[];
        this.backendRawECGList = [];
        this.fftList = [];
        this.tempTimeECG = [];
        this.minX = 0;
        this.maxX = 100;
        this.minY = 1500;
        this.maxY = 2500;
        this.yDisplayValues = [];
        this.xDisplayValues = [];

        this.graphTimerState = NoTimerSet;
        this.ECG_Generator = new ECG();
        this.runningNormer = new RunningNormer()
        this.filter = new FilterECG();

    }
    displayECGData(newECGReadingList = []){

        if(BLESampleRate.wasSampleRateUpdated() === true){
            this.graphTimerState = NoTimerSet;
            this.backendRawECGList.push(this.rawECGDataList.splice(0,this.rawECGDataList.length));
            this.tempTimeECG.length = 0;
            this.ECGTimeDislayValues.length = 0;
        }

        if(this.graphTimerState === NoTimerSet){
            this.graphTimerState = TimerBegan;
            // this.maxX = this.determineMaxX();
            //This allows the ecg arrays to collect enough data to display
            //before moving the array
            setTimeout(()=>this.graphTimerState = TimerEnded,BLESampleRate.getSampleRateInMills())
        }

        this.time = this.time + 1;
        this.recentEcgIndex = this.recentEcgIndex + 1;

        //Start the timer if there are timer set yet and we just started

        this.rawECGDataList.push(...newECGReadingList);
      
        newECGReadingList.forEach((rawECG,index)=>{
            this.tempTimeECG.push({x:this.time,y:rawECG})

            if(this.graphTimerState === TimerEnded){
                this.backendRawECGList.push(this.rawECGDataList.shift());
                this.tempTimeECG.shift();
                // this.fftList.shift()
            }

            if(index < newECGReadingList.length - 1)
                this.time = this.time + 1;        
            
            
        })
       
        const filtered_array = this.filter.filter(this.rawECGDataList);
        // console.log("filtered_array(Savitzku-Golay): ",filtered_array)
        // console.log('filtered_array',filtered_array)
        const normalizedData = this.normalize(filtered_array);
        // console.log('this.rawECGDataList',this.rawECGDataList)
        // console.log('normalizedData',normalizedData)

        this.ECGTimeDislayValues = this.replaceForFilteredArray(normalizedData,this.tempTimeECG);
        // console.log("this.ECGTimeDislayValues",this.ECGTimeDislayValues);
        // console.log("\n")


        
        // this.ECGTimeDislayValues.push({x:this.time,y:this.normalize(newECGReading)})

        // if(newECGReading>= 1500 && newECGReading <= 2500){
           

        // }else{
        //     this.rawECGDataList.push(0)
        //     this.ECGTimeDislayValues.push({x:this.time,y:0})  
        // }
               
       //console.log("this.ECGTimeDislayValues",this.ECGTimeDislayValues)
        this.findMinXDomain(); //update the max
        this.findMaxXDomain()
        const minY = this.findMinYDomain();// update the min first 
        this.findMaxYDomain(minY);// update the min first 
        

       
        return this.ECGTimeDislayValues;
    }

    // displayECGData(newECGReading){
    //     this.recentEcgIndex = this.recentEcgIndex + 1;
    //     this.time = this.time + 1;

    //     if(this.graphTimerState === NoTimerSet){
    //             this.graphTimerState = TimerBegan;
    //             // this.maxX = this.determineMaxX();
    //             //This allows the ecg arrays to collect enough data to display
    //             //before moving the array
    //             setTimeout(()=>this.graphTimerState = TimerEnded,1000)
    //         }
        
        
       
    //     //Make sure you get enough data to plot
 
        
           
            

        
    //     this.rawECGDataList.push(newECGReading);
    //     this.determineYDisplay(newECGReading)
       
    //     if(this.graphTimerState  === TimerEnded){
    //         this.backendRawECGList.push(this.rawECGDataList.shift());
    //         this.ECGTimeDislayValues.splice(0,1); 
    //     }

       
    //     this.findMinXDomain();
    //     this.findMaxXDomain();
    //     this.findMinYDomain();// update the min first 
    //     this.findMaxYDomain();
    //     ////console.log("this.maxX: " + this.maxX +",this.time: " + this.time)

    //        return this.ECGTimeDislayValues;
    // }
    replaceForFilteredArray(filtered_array = [],objArray){
        const result =  objArray.map((ecgTimeObj,index)=>{
            
              ecgTimeObj.y = filtered_array[index];
            return ecgTimeObj;
        })

       
        return result;
    }
     normalize(list) {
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
     }

     /**FFT and return  Magnitudes */
     performFFT(signalList){
        const resultFFT = []
        while(signalList.length > 0){
            let exponentValueOfBase2 = Math.pow(2,parseInt(Math.log2(signalList.length)));
            const fftSignal = util.fftMag(fft(signalList.splice(0,exponentValueOfBase2)),10);
                resultFFT.push(...fftSignal);
            }

            // resultFFT.push(...fftSignal);
        
        
        return resultFFT;
    }

    // performFFT(signalList){
    //     const resultFFT = []
    //     while(signalList.length > 0){
    //         let exponentValueOfBase2 = Math.pow(2,parseInt(Math.log2(signalList.length)));
    //         const currentList = signalList.splice(0,exponentValueOfBase2)
    //         // console.log("fftInPlace",fftInPlace(currentList))
    //         const fftSignal = fftInPlace(currentList);
    //             // fftSignal.forEach((value)=>{
    //             //     resultFFT.push(value[1]);
    //             // })
    //             resultFFT.push(...fftSignal);
    //         }

    //         // resultFFT.push(...fftSignal);
        
        
    //     return resultFFT;
    // }
    
     findMaxYDomain(minY){

        if(this.ECGTimeDislayValues.length > 0){
            const temp = [];
            this.ECGTimeDislayValues.forEach(e=>temp.push(e.y));
            const tempMaxY = max(temp);
            const factor = (0.1 * tempMaxY)
            if(tempMaxY < 0)
                this.maxY =  tempMaxY - factor;
            else
                this.maxY =  tempMaxY + factor

            if(minY > this.maxY || minY === this.maxY)
                this.maxY = minY + factor;
        }


        //Make sure that the max Domain/Range value of the graph
        //Is always bigger than the min Domain/Range
        
       

        return this.maxY;
    }

     findMinYDomain(){
        if(this.ECGTimeDislayValues.length > 0){
            const temp = [];
            this.ECGTimeDislayValues.forEach(e=>temp.push(e.y));

            const tempMin = min(temp);
            if(tempMin < 0)
                this.minY =  tempMin + (0.1 * tempMin);
            else
                this.minY =  tempMin - (0.1 * tempMin);
                
           //console.log("this.minY",this.minY)
    
        }

        return this.minY;
    }
    findMinXDomain(){
        if(this.ECGTimeDislayValues.length > 0){
           
            const temp = [];
            this.ECGTimeDislayValues.forEach(e=>temp.push(e.x));
         
            this.minX = min(temp) ;
           //console.log("this.minX",this.minX)

       }

       return this.minX;
    }
    findMaxXDomain(){
        if(this.ECGTimeDislayValues.length > 0){
           
            const temp = [];
            this.ECGTimeDislayValues.forEach(e=>temp.push(e.x));
         
            this.maxX = max(temp) + 1;
           //console.log("this.maxX",this.maxX)

       }

       return this.maxX;
    }

    getMinX(){
        return this.minX;
    }
    getMaxX(){
        return this.maxX;
    }

    getMaxY(){
        return this.maxY;
    }

    getMinY(){
        return this.minY;
    }
    getLastECGPos(){
        return this.recentEcgIndex;
    }

    determineMaxX(){
        const {width} = Dimensions.get("screen");
        // alert("value " + (width/411.42857142857144) * 100)
        return (width/411.42857142857144) * 100;
    }
}