import { classicalElectronRadiusDependencies } from 'mathjs';
import { Device,BleManager,LogLevel,ConnectionPriority } from 'react-native-ble-plx';
import { call } from 'react-native-reanimated';
import {Platform} from 'react-native'

export const TransactionId = "metronome";
export class BLEDevice{

    constructor(device){
        this.initBLEDevice(device);
    }

    initBLEDevice(device){
        if(this.isDevice(device)){
            this.device = device;
            this.charactListener = null;
            this.characteristics  = null;
            this.onDisconnectedListener = null;
            this.isDevicedConnected = false;
        }else{
            throw new Error(`${device} is not a BLE Device object`);
        }
    }
    isDevice(device){
        return device instanceof Device;
    }

    hasDevice(){
        return this.isDevice(this.device);
    }
    
    // readECGData(callback){
    //     if(this.hasDevice()){
           
    //      const bleManager = new BleManager();

    //      //Listen for device connectivity
    //      this.isDevicedConnected = true;
          
    //      bleManager.connectToDevice(this.device.id,{refreshGatt:"OnConnected"})
    //      .then((device)=>{
    //          this.device = device;
    //             return bleManager.requestConnectionPriorityForDevice(this.device.id,ConnectionPriority.High,TransactionId)         
    //       }).then((device)=>{
            
        
     
    //      return device.discoverAllServicesAndCharacteristics(TransactionId);
      
    //  }).then((device)=>{
    //          this.device = device;
    //          const serviceUUID = "3368ffa9-77bf-46b2-a148-1cbeb8ca490c";
    //          return device.characteristicsForService(serviceUUID)
    //      }).then((characteristics)=>{
    //          this.characteristics = characteristics;
    //          const desiredCharacteristics =  characteristics[0];
              
    //          const charactListener = desiredCharacteristics._manager.monitorCharacteristicForDevice(this.device.id,desiredCharacteristics.serviceUUID,desiredCharacteristics.uuid,(err,charac)=>{
       
             
    //              if(err){
    //                  this.getError(err,callback)
    //                  charactListener.remove();
    //                  bleManager.cancelTransaction(TransactionId);
    //                 //  bleManager.destroy();
    //                 //  clearInterval(determineDeviceConnection);
    //              }else if(this.isDevicedConnected === true){
    //                callback(null,charac.value);
    //              }else if(this.isDevicedConnected === false){
    //                 charactListener.remove();
    //                 bleManager.cancelTransaction(TransactionId);
    //                 bleManager.destroy();
    //                 callback(`Metronome device ${this.device.id} is disconnected`);
    //                 // clearInterval(determineDeviceConnection);

    //              } 
                
    //              },TransactionId)
                 
            
    //      }).then(()=>{
    //          console.log("adding on Disconnect")
    //          const subscribe = bleManager.onDeviceDisconnected(this.device.id,(err,device)=>{
    //              subscribe.remove();
    //             if(err){
    //                console.log("disconnection error",JSON.stringify(err));
   
    //                this.getError(err,callback)
                   
    //             }
                
    //              })
    //      }).catch((BLEError)=>{
    //          console.log("error" +JSON.stringify(BLEError) + ", message:" + BLEError)
    //          this.getError(BLEError,callback);
    //      })
         
    //     }
    //  }
    readECGData(callback){
        if(this.hasDevice()){
         
         this.stopReadingECGData()
         .then()
         .catch()
         .finally(()=>{
            const bleManager = new BleManager();
            const subscription = bleManager.onStateChange((state) => {
                if (state === 'PoweredOn') {
                   bleManager.connectToDevice(this.device.id,{autoConnect:true,timeout:10000,requestMTU:287})
                    .then((device)=>{
                        return device.discoverAllServicesAndCharacteristics();
                    }).then((device)=>{
                        this.device = device;
                        const serviceUUID = "3368ffa9-77bf-46b2-a148-1cbeb8ca490c";
                        return device.characteristicsForService(serviceUUID)
                    }).then((characteristics)=>{
                        this.characteristics = characteristics;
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
                            
                       
                    }).then(()=>{
                        return this.device.onDisconnected((err,device)=>{
                        if(err){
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
}