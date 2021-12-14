import reactotron from 'reactotron-react-native';
import {io,Socket} from 'socket.io-client'
import { patient_is_recording, patient_stopped_liveview, provider_is_watching, provider_stopped_montoring } from '../../apis/LiveViewNotifications/notification';
import { store } from '../../redux';
import { setUserConnectionIDSocket } from '../../redux/actions/userSocketActions/actions';
import { generateUniqueID } from '../Utils/IDGenerator';
import { BASEURL } from './BASEURL';
import { CENTRE_NAMESPACE } from './namespaces';
 
export class ECGMedicalDataStreamerClass{

    #socket;
    #connected
    #assID
    #user_profile
    constructor(assID,userProfile){
        this.#assID = assID;
        const uniqueConnectionID = generateUniqueID();
        this.#user_profile = userProfile
        this.#socket = io(BASEURL + CENTRE_NAMESPACE,{
            query:{
                room:assID,
            },
          transports:['websocket'],
          upgrade:false,
        }).compress(true);
        this.connectSocket(uniqueConnectionID)
    }

    connectSocket(connectionID){
         if(this.#socket instanceof Socket){
             //https://stackoverflow.com/questions/24224287/list-of-socket-io-events
            this.#socket.on("connect_error",(err)=>{
                this.#connected = false;
                console.log("COnnection err ++++++",JSON.stringify(err))
            })

            this.#socket.on("error",(err)=>{
                this.#connected = false;
                console.log(",,,,,,,,,,,,,,,,,,socket error",err)
            })
            
            this.#socket.on("connect",async ()=>{
                const {user_type} = this.#user_profile ;
                const UserSocketConnectionID = store.getState().userSocketReducer.UserSocketConnectionID;
                reactotron.logImportant("user_type === 'patient' &&  UserSocketConnectionID === null",user_type === 'patient' &&  UserSocketConnectionID === null)
                   if(user_type === 'patient' &&  UserSocketConnectionID === null)
                            await patient_is_recording(this.#user_profile)
                    else
                            await provider_is_watching(this.#user_profile)
                   
                    
                   setUserConnectionIDSocket(connectionID)

                });

            
                this.#socket.on('ping',(data)=>{
                    this.#socket.emit('pong', {beat: store.getState().userDataStorageObject.userProfile.first_name});
                      
                });
               
         }
      
    }

    StreamECGDataToCloud(dataToStream = {}){
        if(this.#socket){
            this.#socket.volatile.compress(true).emit("ecg_0",{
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

            this.#socket.volatile.on(this.#assID,({data})=>{
                this.#socket.receiveBuffer = [];
                this.#socket.sendBuffer = [];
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
    
     releaseAllSocketResources(){
        if(this.#socket instanceof Socket && this.#socket){
            this.#socket.offAny();
            this.#socket.disconnect()
            this.#socket = undefined;
            setUserConnectionIDSocket(null)

            const {user_type} = this.#user_profile;

            if(user_type === 'patient'){
                patient_stopped_liveview(this.#user_profile).catch()
            }else{
                provider_stopped_montoring(this.#user_profile).catch()
            }

        }

     }
     disconnectFromSocket(){
         if(this.#socket instanceof Socket){
            this.#socket.offAny();
            this.#socket.disconnect()
            setUserConnectionIDSocket(null)
         } 
     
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