import {min,max, re} from 'mathjs';
import { Dimensions,Alert } from 'react-native';
import  {ECG} from '../GraphUtils/ECG';
import {RunningNormer} from '../BLEUtils/RunningNormer';
import {FilterECG} from '../ECGFilters/HighPassFilter'
// This constant makes sure that values fall within the range 
//of values of the graph
const RANGE = 500; 


//Timer constants
const NoTimerSet = -1;
const TimerBegan = 0;
const TimerEnded = 1;

export class GraphPlotter{
    
    constructor(){
        this.time = 0;
        this.recentEcgIndex = -1;//no value in the array
        this.ECGDisplayValues = [];
        this.ECGTimeDislayValues =[];
        this.unSeenECGValues = [];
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

        if(this.graphTimerState === NoTimerSet){
            this.graphTimerState = TimerBegan;
            // this.maxX = this.determineMaxX();
            //This allows the ecg arrays to collect enough data to display
            //before moving the array
            setTimeout(()=>this.graphTimerState = TimerEnded,3000)
        }

        this.time = this.time + 1;
        this.recentEcgIndex = this.recentEcgIndex + 1;

        //Start the timer if there are timer set yet and we just started

        
      
        newECGReadingList.forEach((ecg,index)=>{
            // if(ecg >= 1500 && ecg <= 2500){
            //     this.runningNormer.norm_value(ecg))
            // }else{
            //     this.ECGDisplayValues.push(null)
            // }
            this.ECGDisplayValues.push(ecg)
            // this.tempTimeECG.push({x:this.time,y:ecg})
            this.ECGTimeDislayValues.push({x:this.time,y:ecg})
    
            if(this.graphTimerState === TimerEnded){
                this.unSeenECGValues.push(this.ECGDisplayValues.shift());
                // this.tempTimeECG.shift()
                this.ECGTimeDislayValues.shift();
            }

            if(index < newECGReadingList.length - 1)
                this.time = this.time + 1;
            
        })
        // console.log("this.ECGTimeDislayValues",this.ECGTimeDislayValues);

        // const filtered_array = this.filter.filter(this.ECGDisplayValues)
        // this.ECGTimeDislayValues = this.replaceForFilteredArray(filtered_array,this.tempTimeECG);
        // this.ECGTimeDislayValues.push({x:this.time,y:this.normalize(newECGReading)})

        // if(newECGReading>= 1500 && newECGReading <= 2500){
           

        // }else{
        //     this.ECGDisplayValues.push(0)
        //     this.ECGTimeDislayValues.push({x:this.time,y:0})  
        // }
               
        
        this.findMinXDomain(); //update the max
        this.findMaxXDomain()
        this.findMinYDomain();// update the min first 
        this.findMaxYDomain();// update the min first 
        

       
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
 
        
           
            

        
    //     this.ECGDisplayValues.push(newECGReading);
    //     this.determineYDisplay(newECGReading)
       
    //     if(this.graphTimerState  === TimerEnded){
    //         this.unSeenECGValues.push(this.ECGDisplayValues.shift());
    //         this.ECGTimeDislayValues.splice(0,1); 
    //     }

       
    //     this.findMinXDomain();
    //     this.findMaxXDomain();
    //     this.findMinYDomain();// update the min first 
    //     this.findMaxYDomain();
    //     // console.log("this.maxX: " + this.maxX +",this.time: " + this.time)

    //        return this.ECGTimeDislayValues;
    // }
    replaceForFilteredArray(filtered_array = [],objArray){
        const result =  objArray.map((ecgTimeObj,index)=>{
            
              ecgTimeObj.y = filtered_array[index];
            return ecgTimeObj;
        })

       
        return result;
    }
    normalize(x){

        const normalizedECG = (x - min(this.ECGDisplayValues))/(max(this.ECGDisplayValues) - min(this.ECGDisplayValues));

        return isNaN(normalizedECG) || normalizedECG === Infinity ? 0 : normalizedECG;
    }
    
     findMaxYDomain(){
        if(this.ECGTimeDislayValues.length > 0){
            const temp = [];
            this.ECGTimeDislayValues.forEach(e=>temp.push(e.y));
            
            this.maxY = max(temp) + RANGE;
        }
        const min = this.findMinYDomain();

        //Make sure that the max Domain/Range value of the graph
        //Is always bigger than the min Domain/Range
        if(min > this.maxY || min === this.maxY)
            this.maxY = min + RANGE;

        return this.maxY;
    }

     findMinYDomain(){
        if(this.ECGTimeDislayValues.length > 0){
            const temp = [];
            this.ECGTimeDislayValues.forEach(e=>temp.push(e.y));
            
             this.minY = min(temp) - RANGE;
        }

        return this.minY;
    }
    findMinXDomain(){
        if(this.ECGTimeDislayValues.length > 0){
           
            const temp = [];
            this.ECGTimeDislayValues.forEach(e=>temp.push(e.x));
         
            this.minX = min(temp) ;
       }

       return this.minX;
    }
    findMaxXDomain(){
        if(this.ECGTimeDislayValues.length > 0){
           
            const temp = [];
            this.ECGTimeDislayValues.forEach(e=>temp.push(e.x));
         
            this.maxX = max(temp) + 5;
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