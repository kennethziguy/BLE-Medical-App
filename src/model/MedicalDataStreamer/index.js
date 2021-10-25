import {} from 'react-native'
import reactotron from 'reactotron-react-native';
import {Manager,io,Socket} from 'socket.io-client'
import { store } from '../../redux';
import { ENDPOINT } from './endpoint';
import { SENSORS_DATA_NAMESPACE } from './namespaces';

export class ECGMedicalDataStreamerClass{

    #socket;
    #connected
    #assID
    constructor(assID,userProfile){
        this.#assID = assID;
        this.#socket = io(ENDPOINT + SENSORS_DATA_NAMESPACE,{
            query:{
                room:assID,
                user_profile:JSON.stringify(userProfile)
            },
            
        });
        this.connectSocket()
    }

    connectSocket(){
         
        this.#socket.on("connect_error",(err)=>{
            this.#connected = false;
            console.log("COnnection err ++++++",err)
        })
        
        this.#socket.on("connect",()=>{
                
                console.log("socket.id: " + this.#socket.id);
                this.#connected = true;
                
            });
    }

    StreamECGDataToCloud(dataToStream = {}){
        if(this.#socket){
            this.#socket.volatile.emit("ecg_0",{
             data:dataToStream,
             associationID:this.#assID,
          })
        }else{
             throw new Error("Socket was not initialized")
         }
     }

     streamECGDataToAIModel(rawECG = []){
        if(this.#socket){ 
            this.#socket.emit("trigger_model",{
             data:rawECG,
             associationID:this.#assID,
             user_profile:JSON.stringify(store.getState().userDataStorageObject.userProfile),
             sampling_rate:`${store.getState().userDataStorageObject.deviceInformation.sample_rate}`
          })
        }else{
             throw new Error("Socket was not initialized")
         }
     } 

     getStreamedECGDataFromCloud(callback){
        if(this.#socket){

            this.#socket.on(this.#assID,({data})=>{
             callback(data)
         })
        }else{
            throw new Error("Socket was not initialized")
        }
     }
     getTheStateOfThePatientDataUpload(state){
        if(this.#socket){

            this.#socket.emit('patient_is_uploading',{
                isUploading:state,
                associationID:this.#assID
            })
        }else{
            throw new Error("Socket was not initialized")
        }
     }
     listenForPatientDataUploadState(callback){
        if(this.#socket){
 
            this.#socket.on("patient_is_uploading_to_provider",({isUploading})=>{
                callback(isUploading)
            })
        }else{
            throw new Error("Socket was not initialized")
        }
     }

     releaseAllSocketResources(){
        if(this.#socket){
            this.#socket.offAny();
            this.#socket.disconnect()
            this.#socket = undefined;
        }

     }
     disconnectFromSocket(){
        this.#socket.offAny();
        this.#socket.disconnect()
     }

     setAssociationID(assID){
         this.#assID = assID;
         this.#socket.offAny();
         this.#socket.disconnect()
         this.#socket = io(ENDPOINT + SENSORS_DATA_NAMESPACE,{
            query:{
                room:assID
            },
        });
         this.connectSocket()
     }
}