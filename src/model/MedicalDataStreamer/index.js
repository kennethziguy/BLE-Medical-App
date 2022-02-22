import {io,Socket,} from 'socket.io-client'
import { patient_is_recording, patient_stopped_liveview, provider_is_watching, provider_stopped_montoring } from '../../apis/LiveViewNotifications/notification';
import { store } from '../../redux';
import { setUserConnectionIDSocket } from '../../redux/actions/userSocketActions/actions';
import { BLESignalProcessingBridge } from '../SignalComputation/BLESignalProcessingBridge';
import { CartoonyWindowDiscreteWavelet } from '../SignalComputation/WindowProcessing/CartoonyWindowDiscreteWavelet';
import { WindowECGHealthMetrics } from '../SignalComputation/WindowProcessing/HealthMetrics';
import { WindowDiscreteWaveletNoiseRemoval } from '../SignalComputation/WindowProcessing/WindowDiscreteWaveletNoiseRemoval';
import { generateUniqueID } from '../Utils/IDGenerator';
import { BASEURL } from './BASEURL';
import { CENTRE_NAMESPACE } from './namespaces';
 
export const  ECGLiveView = (function(){
    var instance;
    function init(){
        var socket;
        var assID;
        var user_profile;
    
    
       function connectSocket(connectionID){
             if(socket instanceof Socket){
                 //https://stackoverflow.com/questions/24224287/list-of-socket-io-events
                socket.on("connect_error",(err)=>{
                    console.log("COnnection err ++++++",JSON.stringify(err))
                })
    
                
                socket.on("connect",async ()=>{
                    socket.sendBuffer = []
                    socket.receiveBuffer = []
                    
                    const {user_type} = user_profile ;              
                    
    
                    const UserSocketConnectionID = store.getState().userSocketReducer.UserSocketConnectionID;
    
                       if(user_type === 'patient' &&  UserSocketConnectionID === null)
                                await patient_is_recording(user_profile)
                        else
                                await provider_is_watching(user_profile)
                       
                        
                       setUserConnectionIDSocket(connectionID)
    
                    });
    
             }
          
        }
        
       
    
       function feedProviderLivewView(dataToStream = {}){
            if(socket instanceof Socket){
                socket.volatile.compress(true).emit('patient_streaming', {
                          data:dataToStream,
                          assoc_id:assID,
                       })
            }

         }
    
        
         function feedModel(data){
            if(socket instanceof Socket){ 

                    // Emit the data to all models
                 socket.emit("trigger_model",data);
            }
         } 
     
       
      function disconnectFromSocket(){
       
        if(socket instanceof Socket){
           socket.offAny();
           socket.disconnect()
           socket = undefined;
           setUserConnectionIDSocket(null)
           const {user_type} = user_profile;

           if(user_type === 'patient'){
               patient_stopped_liveview(user_profile).catch()
           }else{
               provider_stopped_montoring(user_profile).catch()
           }
        } 
    }
        
         
    
       
        return{
            initialize:(assID,userProfile)=>{
                assID = assID;
                const uniqueConnectionID = generateUniqueID();
                
                user_profile = userProfile;
                const {user_type} = user_profile;
            
                socket = io(BASEURL + CENTRE_NAMESPACE,{
                    query:{
                        assoc_id:assID,
                        user_type:user_type,
                        user_profile:JSON.stringify(user_profile)
                    },
                    path: "/centre/liveview/",
                }).compress(true);
        
                connectSocket(uniqueConnectionID)
        
           
                
            },
            updateAIModel:(data)=>{
                feedModel(data)
            },
            update:(data)=>{// it is an observer to the ECG sensor
                const liveViewData = {
                    raw_ecg:BLESignalProcessingBridge.getInstance().getStreamedECGSignal(),
                    cartoony_ecg:CartoonyWindowDiscreteWavelet.getInstance().getWindowCartoony(),
                    Heart_Rate:WindowECGHealthMetrics.getInstance().get_health_metrics().heart_rate,
                    Heart_Rate_Variability:WindowECGHealthMetrics.getInstance().get_health_metrics().heart_rate_variability,
                    window_wavelet:WindowDiscreteWaveletNoiseRemoval.getInstance().getProcessedValues()
                }
                feedProviderLivewView(liveViewData)
            },
            reset:()=>{
                disconnectFromSocket() 

            }
            ,
            setAssociationID:(assID)=>{
                assID = assID;
                socket.offAny();
                socket.disconnect()
                socket = io(ENDPOINT + SENSORS_DATA_NAMESPACE,{
                   query:{
                       room:assID
                   },
               });
                connectSocket()
            },
            disconnectFromSocket(){
       
                if(socket instanceof Socket){
                   socket.offAny();
                   socket.disconnect()
                   socket = undefined;
                   setUserConnectionIDSocket(null)
                   const {user_type} = user_profile;
        
                   if(user_type === 'patient'){
                       patient_stopped_liveview(user_profile).catch()
                   }else{
                       provider_stopped_montoring(user_profile).catch()
                   }
                } 
            },
            releaseAllSocketResources:()=>{
                if(socket instanceof Socket && socket){
                    socket.offAny();
                    socket.disconnect()
                    socket = undefined;
                    setUserConnectionIDSocket(null)
        
                    const {user_type} = user_profile;
        
                    if(user_type === 'patient'){
                        patient_stopped_liveview(user_profile).catch()
                    }else{
                        provider_stopped_montoring(user_profile).catch()
                    }
        
                }
        
             },
             getStreamedECGDataFromCloud:(callback)=>{
                if(socket){
                    socket.on('ecg_viewing',({data})=>{
                        callback(data) 
                    })
                }
             }

        }
    }
    return{
        getInstance:()=>{
            if(!instance){
                instance = init()
            }

            return instance;
        }
    }
})()