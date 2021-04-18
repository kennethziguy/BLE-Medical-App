import { Buffer } from 'buffer';
import { Device,BleManager,Characteristic } from 'react-native-ble-plx';
import { setCharacteristics } from '../../redux/actions/DeviceActions/actions';
import { update_device_information } from '../../redux/actions/UserDataStorageActions/actions';

export const TransactionId = "Centre";

export class BLEDevice{

    constructor(device){
        this.initBLEDevice(device);
    }

    initBLEDevice(device){
        if(this.isDevice(device)){
            this.device = device;
            this.DeviceID = device.id;
            this.charactListener = null;
            this.characteristics  = null;
            this.onDisconnectedListener = null;
            this.isDevicedConnected = false;
            this.characteristicsInfo = []
             this.bleManager = new BleManager();
        }else{
            console.log("BLEDevice error constructor",device)
            throw new Error(`${device} is not a BLE Device object`);
        }
    }
    isDevice(device){
        return device instanceof Device ;
    }

    hasDevice(){
        return this.isDevice(this.device);
    }
    
  
    readECGData(callback){
        if(this.hasDevice()){
         
         this.stopReadingECGData()
         .then()
         .catch()
         .finally(()=>{
            
            const subscription = this.bleManager.onStateChange((state) => {
                if (state === 'PoweredOn') {
                    this.bleManager.connectToDevice(this.device.id,{autoConnect:true,timeout:10000,requestMTU:287})
                    .then((device)=>{
                        return device.discoverAllServicesAndCharacteristics();
                    }).then(()=>{
                        const inforServiceUUID = "3f12245a-791c-40f5-afdd-77379846069f";
                        return this.device.characteristicsForService(inforServiceUUID)
                    }).then((charactInfo)=>{
                        this.characteristicsInfo = charactInfo;
                        const serviceUUID = "3368ffa9-77bf-46b2-a148-1cbeb8ca490c";
                        return this.device.characteristicsForService(serviceUUID)
                    }).then((characteristics)=>{
                        this.characteristics = characteristics;
                        // console.log("characteristics",characteristics)
                        const desiredCharacteristics =  characteristics[0];
                        const charactListener = desiredCharacteristics._manager.monitorCharacteristicForDevice(this.device.id,desiredCharacteristics.serviceUUID,desiredCharacteristics.uuid,(err,charac)=>{
                  
                            if(err){
                                
                                console.log("desiredCharacteristics listener",JSON.stringify(err));
            
                                charactListener.remove();
                                this.stopReadingECGData()
                                .then()
                                .catch()
                                .finally(()=>{
                                    //Decide what to do
                                })
                                this.getError(err,callback)                 
                               }else{
                              callback(null,charac.value);
                            }                 
                        },TransactionId)
                            this.getDeviceInformation();
                       setCharacteristics(characteristics)
                    }).then(()=>{
                        return this.device.onDisconnected((err,device)=>{
                        if(err){
                            console.log("Disconnection from reading",JSON.stringify(err))
                            this.stopReadingECGData();
                           this.getError(err,callback)                 
                           
                        }
                       
                         })
                    }).catch((err)=>{
                        console.log("error" +JSON.stringify(err) + ", message:" + err)
                        this.getError(err,callback)                 
                       })
                    subscription.remove();
                }
            }, true);
           
         })   
         
        }

     }

     getDeviceInformation(){
            console.log("Get Device info called")
         if(this.characteristicsInfo.length > 0){
             
            const promises = []
            for(let i = 0; i < this.characteristicsInfo.length ; i++){
                const info = this.characteristicsInfo[i].read()
                promises.push(info )
            }
               Promise.all(promises).then((result)=>{
                   const deviceInfo = {};
                   for(let i = 0; i < result.length; i++){
                    const data  = Buffer.from(result[i].value,"base64").toLocaleString();
                    const keyPair = data.split(":");
                    deviceInfo[keyPair[0]] = keyPair[1]
                   }
                   console.log("&&&&&&&&&&&&device information resul&&&&&&&&&&&&t",deviceInfo)

                   //Update the device information
                   update_device_information(deviceInfo)
                   
               }).catch((err)=>{
                   console.log("Device information error",JSON.stringify(err))
               })  
         }
        
     }

     readECGDataFromCharacteristic(characteristics,callback){
         this.characteristics = characteristics;
         if(characteristics[0] instanceof Characteristic){
            console.log("readECGDataFromCharacteristic monitor",characteristics)
            characteristics[0].monitor((err,charac)=>{
                  
                console.log('readECGDataFromCharacteristic',charac.value)
                if(err){
                    
                    console.log("desiredCharacteristics listener",JSON.stringify(err));

                    charactListener.remove();
                    this.stopReadingECGData()
                    .then()
                    .catch()
                    .finally(()=>{
                        //Decide what to do
                    })
                    this.getError(err,callback)                 
                   }else{
                  callback(null,charac.value);
                }
            },TransactionId)
         }
     }
 
    getError(err,callback){
        // console.log("desiredCharacteristics listener",JSON.stringify(err));
        console.log("error code ",err.errorCode)

        if(err.errorCode === 201){
            callback(`${err.message}. Turn on your device and Press play to continue!`)
        }else if(err.errorCode === 0){
            callback(`${err.message}. Turn on your device and Press play to continue!`)
        }else if(err.errorCode === 2){
            console.log(`${err.message}.Turn on your device and Press play to continue!`)
        }else{
            callback(`Time to debug, screenshot is needed: ${err}. Press play to continue!`)
        }
    }
    
  
    async stopReadingECGData(){ 

        return new Promise((resolve,reject)=>{
            try{
                const cancelTransaction = this.characteristics[0]._manager.cancelTransaction(TransactionId);
                resolve(cancelTransaction);
             }catch(err){
                //  console.log(err)
                 reject(err)
                 return;
             }
        })
       
    }

    releaseResources(){
        this.stopReadingECGData()
        this.characteristics[0]._manager.destroy(); 
    }
    getCancellationId(){
        return TransactionId;
    }

     stopDeviceConnection(){
     
        return this.device.cancelConnection()
      
    }
    disconnectDevice(){
        if(typeof this.DeviceID === "string"){
          
            //Get the characteristic manager
            const manager = this.characteristics[0]._manager;
            //Cancel the transaction
            manager.cancelTransaction(TransactionId);
            console.log("Manager before",manager)
            //Remove all active listeners to eliminate data duplication
            const subs = manager._activeSubscriptions;
            for(const listener in manager._activeSubscriptions){
                subs[listener].remove();
            }
            
            
            console.log("Manager after",manager)
            //Cancel device connection
            manager.cancelDeviceConnection(this.DeviceID).then((device)=>{
                console.log("Disconnected device",device)
            }).catch((err)=>{
                console.log("Disconnection error",JSON.stringify(err))

            })
             
       
        }
      }
      
      disconnectFromDevice(device){
          if(device instanceof BLEDevice){
            const manager = device.characteristics[0]._manager;
            // console.log("manager",manager)

            manager.cancelTransaction(TransactionId);
            // manager.remove(); 
          }
      }
    getDeviceID(){
        return this.DeviceID;
    }

    getDeviceInstance(){
        return this.device;
    }
}