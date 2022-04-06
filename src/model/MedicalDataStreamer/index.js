import {io,Socket,} from 'socket.io-client'
import { patient_is_recording, patient_stopped_liveview, provider_is_watching, provider_stopped_montoring } from '../../apis/LiveViewNotifications/notification';
import { store } from '../../redux';
import { provider_change_liveview } from '../../redux/actions/RemoteUserData/actions';
import { setUserConnectionIDSocket } from '../../redux/actions/userSocketActions/actions';
import { BLESignalProcessingBridge } from '../SignalComputation/BLESignalProcessingBridge';
import { CartoonyWindowDiscreteWavelet } from '../SignalComputation/WindowProcessing/CartoonyWindowDiscreteWavelet';
import { WindowECGHealthMetrics } from '../SignalComputation/WindowProcessing/HealthMetrics';
import { generateUniqueID } from '../Utils/IDGenerator';
import { BASEURL } from './BASEURL';
import { CENTRE_NAMESPACE } from './namespaces';
import * as NotificationAPI from '../../apis/notification/index'

export const  ECGLiveView = (function(){
    var instance;
    function init(){
        var socket;
        var assID;
        var user_profile;
        var patient_in_liveview;

    
    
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
    
                       if(user_type === 'patient' &&  UserSocketConnectionID === null && patient_in_liveview === false){
                        await patient_is_recording(user_profile)

                       }else if(user_type === 'provider' &&  UserSocketConnectionID === null && store.getState().remoteUserObject.differentLiveView === true){
                            await provider_is_watching(user_profile)
                            provider_change_liveview(false)
                        }
                       
                        
                       setUserConnectionIDSocket(connectionID)

                       if(socket instanceof Socket){
                            socket.io.on('ping', function(data) {
                                console.log('server ping',user_type)
                                socket.io.emit('pong',{})
                            })
                        }

                       if(socket instanceof Socket){
                        socket.on("disconnect",(reason)=>{
                            console.log('disconnection messsage',reason)
                            if(reason === 'transport close'){
                                
                            }

                        })
                       }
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
        patient_in_liveview = false;
    }
        
         
    
       
        return{
            initialize:async (id,userProfile)=>{
                disconnectFromSocket()
                const uniqueConnectionID = generateUniqueID();

                //Get user type
                user_profile = userProfile;
                const {user_type} = user_profile;

                //Get Notification target IDs
                const authToken = store.getState().authRespObject.token
                const {notification_target_id}  = await  NotificationAPI.getNotificationIDList(authToken)

                socket = io(BASEURL + CENTRE_NAMESPACE,{
                    query:{
                        assoc_id:id,
                        user_type:user_type,
                        user_profile:JSON.stringify(user_profile),
                        notification_target_id:notification_target_id
                    },
                    path: "/centre/liveview/",
                    timeout:50000
                }).compress(true);
                connectSocket(uniqueConnectionID)
                assID = `${id}`;

                if(user_type === 'patient'){
                    patient_in_liveview = true;
                }else{
                    patient_in_liveview = false;
                }
                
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
                }
                feedProviderLivewView(liveViewData)
            },
            reset:()=>{
                disconnectFromSocket() 

            }
            ,
            setAssociationID:(id)=>{
                assID = id;
                socket.offAny();
                socket.disconnect()
                socket = io(ENDPOINT + SENSORS_DATA_NAMESPACE,{
                   query:{
                       room:id
                   },
               });
                connectSocket()
            },
            disconnectFromSocket(){
       
                disconnectFromSocket()
            },
            releaseAllSocketResources:()=>{
                disconnectFromSocket()
        
             },
             getStreamedECGDataFromCloud:(callback)=>{
                if(socket instanceof Socket){
                    socket.volatile.on('ecg_viewing',({data})=>{
                        socket.sendBuffer = []
                        socket.receiveBuffer = []                        
                        callback(data) 
                    })
                }
             },
             BleManagerDisconnectPeripheral:()=>{
                 disconnectFromSocket()
             },
             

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