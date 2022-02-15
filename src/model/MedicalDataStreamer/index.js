import {io,Socket,} from 'socket.io-client'
import { patient_is_recording, patient_stopped_liveview, provider_is_watching, provider_stopped_montoring } from '../../apis/LiveViewNotifications/notification';
import { store } from '../../redux';
import { setUserConnectionIDSocket } from '../../redux/actions/userSocketActions/actions';
import { generateUniqueID } from '../Utils/IDGenerator';
import { BASEURL } from './BASEURL';
import { FormatModelData } from './DataCollector/ECG';
import { CENTRE_NAMESPACE } from './namespaces';
 
export class ECGMedicalDataStreamerClass{

    #socket
    #assID
    #user_profile
    #modelFormat
    
    constructor(assID,userProfile){
        this.#assID = assID;
        const uniqueConnectionID = generateUniqueID();
        
        this.#user_profile = userProfile;
        const {user_type} = this.#user_profile;
    
        this.#socket = io(BASEURL + CENTRE_NAMESPACE,{
            query:{
                assoc_id:assID,
                user_type:user_type,
                user_profile:JSON.stringify(this.#user_profile)
            },
            path: "/centre/liveview/",
        }).compress(true);

        this.connectSocket(uniqueConnectionID)

      if(user_type === 'patient'){
        this.#modelFormat = new FormatModelData()
        this.#modelFormat.addFormattedDataObervser(this)
      }
        
    }

    connectSocket(connectionID){
         if(this.#socket instanceof Socket){
             //https://stackoverflow.com/questions/24224287/list-of-socket-io-events
            this.#socket.on("connect_error",(err)=>{
                console.log("COnnection err ++++++",JSON.stringify(err))
            })

            
            this.#socket.on("connect",async ()=>{
                this.#socket.sendBuffer = []
                this.#socket.receiveBuffer = []
                
                const {user_type} = this.#user_profile ;              
                

                const UserSocketConnectionID = store.getState().userSocketReducer.UserSocketConnectionID;

                   if(user_type === 'patient' &&  UserSocketConnectionID === null)
                            await patient_is_recording(this.#user_profile)
                    else
                            await provider_is_watching(this.#user_profile)
                   
                    
                   setUserConnectionIDSocket(connectionID)

                });

         }
      
    }
    
   

    StreamECGDataToCloud(dataToStream = {}){
        if(this.#socket){
            this.#socket.compress(true).emit('patient_streaming', {
                      data:dataToStream,
                      assoc_id:this.#assID,
                   })
            
        }
     }

     update(data){
        this.streamECGDataToAIModel(data)
    }
     streamECGDataToAIModel(data){
        if(this.#socket){ 
                // Emit the data to all models
                this.#socket.emit("trigger_model",data);
            
            
        }
     } 
 
     getStreamedECGDataFromCloud(callback){
        if(this.#socket){
            this.#socket.on('ecg_viewing',({data})=>{
                callback(data) 
            })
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
         if(this.#modelFormat)this.#modelFormat.resets()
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
        this.#modelFormat.resets()
         this.connectSocket()
     }
}