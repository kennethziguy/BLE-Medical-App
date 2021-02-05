import {min,max} from 'mathjs';
import { Dimensions,Alert } from 'react-native';
import {ECG} from '../GraphUtils/ECGTwo';
import moment from "moment"
// This constant makes sure that values fall within the range 
//of values of the graph
const RANGE = 0.5; 


//Timer constants
const NoTimerSet = -1;
const TimerBegan = 0;
const TimerEnded = 1;

const NO_SIGNAL = 0;

export class GraphPlotter{
    
    constructor(){
        this.recentEcgIndex = -1;//no value in the array
        this.ECGDisplayValues = [];
        this.ECGTimeDislayValues = [];
        this.unSeenECGValues = [];
        this.minX =   Date.now();  
        this.maxX = this.minX + 30000;
        this.minY = 1500;
        this.maxY = 2500;
        this.yDisplayValues = [];
        this.xDisplayValues = [];

        this.graphTimerState = NoTimerSet;
        this.ecg = new ECG();

    }
 

    displayECGData(newECGReading){
        
        
        

        this.ECGDisplayValues.push(newECGReading);



        //Filter the data that is outside of an ecg signal
        if(newECGReading>= 1500 && newECGReading <= 2500){
            //Normalize the value
            const norm = this.normalize(newECGReading);
            this.ecg.addECGValue(norm);
        }else{
            this.ecg.addECGValue(NO_SIGNAL); 
        }
        
        const data = this.ecg.tick();

        const ecgTime = Date.now();
        //When Tick returns undefined
        if(data === undefined ){
            this.ECGTimeDislayValues.push({x:ecgTime,y:NO_SIGNAL});

        }else{
            this.ECGTimeDislayValues.push({x:ecgTime,y:data[1]})
        }
        //When tick returns a value
        
        
        

        this.determineXaxis();
        this.findMinYDomain();// update the min first 
        this.findMaxYDomain();

           return this.ECGTimeDislayValues;
    }
   
    normalize(x){
        const normalizedECG = (x - min(this.ECGDisplayValues))/(max(this.ECGDisplayValues) - min(this.ECGDisplayValues));
        return isNaN(normalizedECG) ? 0 : normalizedECG;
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
    determineXaxis(){
        const time = Date.now();

        if(time >= this.maxX){

            console.log(`min: ${this.minX},max: ${this.maxX}`)

            const scaleIncrements = (this.maxX - this.minX) * 0.3;
            this.minX = this.minX + scaleIncrements;
            this.maxX = this.maxX + 10000;
            //remove every element that has x(time) smaller or equal Minx
            let found = this.ECGTimeDislayValues.findIndex(element => element.x < this.minX - 5);

            while(found > -1){
                this.ECGTimeDislayValues.splice(found,1);
                this.unSeenECGValues.push(...this.ECGDisplayValues.splice(found,1));
                found = this.ECGTimeDislayValues.findIndex(element => element.x < this.minX - 5);
            }

            
        }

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