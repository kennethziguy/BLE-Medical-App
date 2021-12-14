import React,{useState,useEffect} from 'react'
import { View, Text,FlatList,Animated,SafeAreaView,TouchableOpacity } from 'react-native'
import CentreAI from '../../components/CentreAI'
import {Avatar,ListItem} from 'react-native-elements'
import { get_patient_biometrics, list_patients_for_provider, list_user_biometrics_parts } from '../../apis/centreProvider/CentreProvider'
import { RemoteUserManagement } from '../../model/UserManagement/RemoteUserManagement'
import {connect} from 'react-redux'
import {get_remote_user_data} from '../../redux/actions/RemoteUserData/actions'
import {update_auth_state} from '../../redux/actions/AuthActions/authActions'
import moment from 'moment'
import { update_patient_biometric_parts } from '../../redux/actions/BiometricsActions/actions'
import LinearGradient from 'react-native-linear-gradient';
import { createShimmerPlaceholder } from 'react-native-shimmer-placeholder'
import { scale } from 'react-native-size-matters'
import CentreAIBack from '../../components/CentreAIBack'
import { convertTimestampsToDays, convertTimestampsToHours, convertTimestampsToMinutes, convertTimestampsToSeconds } from '../../model/Utils/Tools'
import LoadingShimmer from '../../components/LoadingShimmer'
import LoadingSpinner from '../../components/LoadingSpinner'
import {  ECGMedicalDataStreamerClass } from '../../model/MedicalDataStreamer/index'
import {Button,} from 'react-native-elements'
import { store } from '../../redux'
import { add_patient_recording_associationID, remove_patient_recording_associationID } from '../../redux/actions/firebasePushNotificationsActions/actions'
import { SocketHelperSingleton } from '../../model/MedicalDataStreamer/SocketHelper'
import { generateUniqueID } from '../../model/Utils/IDGenerator'
 function BiometricsScreen(props) {
    const remoteUserManager= new RemoteUserManagement(props.remoteUser)
    
    const [biometrics,setBiometrics] = useState([])
    const [loadingData,setLoadingData] = useState(true)
    const [refreshingData,setIsrefreshing] = useState(false)
    const [hasSelectedABatch,setHasSelectedABatch] = useState(false);
    const [isPatientStreaming,setIsPatientStreaming] = useState(true)

    useEffect(()=>{
        get_patient_biometrics(props.token,remoteUserManager.getAssociationId()).then((bios)=>{
          const biosDataList = Object.values(bios);


            setBiometrics(biosDataList.sort((a, b) => b.start_time - a.start_time))
            setLoadingData(false)
            if(refreshingData === true){
              setIsrefreshing(false)
            }

        })

        
       
    },[props.navigation,refreshingData])
    
   
    useEffect(()=>{
      const unsubscribe = props.navigation.addListener('focus', () => {
        const userSocket = SocketHelperSingleton.getServerSocketSingleton()

        if(userSocket instanceof ECGMedicalDataStreamerClass){
          userSocket.disconnectFromSocket()
          userSocket.releaseAllSocketResources()
          SocketHelperSingleton.setServerSingletion(null)
        }
        // do something
      });
  
      return unsubscribe;
    },[props.navigation])

  
    function renderElement({item,i}){
     const days = parseInt((item.end_time - item.start_time)/(1000 * 60 * 60 * 24))
      const hours = parseInt(Math.abs(item.end_time - item.start_time)/(1000 * 60 * 60) % 24)
      const minutes = parseInt(Math.abs(item.end_time - item.start_time) / (1000 * 60) % 60)
      const seconds = parseInt(Math.abs(item.end_time - item.start_time)/1000 % 60)
        return(
                 <ListItem key={i} bottomDivider containerStyle={{margin:scale(5),backgroundColor:"#DBE2E9",borderRadius:scale(10)}}
                 onPress={()=>{
                  //  console.log("hasSelectedABatch",hasSelectedABatch)
                  list_user_biometrics_parts(props.token,item.sequence_id,item.ass_id).then((bio_parts)=>{
                    update_patient_biometric_parts(Object.values(bio_parts))
                    setHasSelectedABatch(false)
                    props.navigation.navigate("ECGScreen")
                })
                setHasSelectedABatch(true)
  
                 }}> 
                     <ListItem.Content >
                     <ListItem.Title style={{fontSize:scale(20),fontWeight:'900'}} allowFontScaling={true} adjustsFontSizeToFit={true}>{moment(item.start_time).format('dddd Do YYYY')}</ListItem.Title>
                  <ListItem.Subtitle style={{fontSize:scale(16)}} allowFontScaling={true} numberOfLines={1} adjustsFontSizeToFit={true}>Start Time: {moment(item.start_time).format('MMMM Do YYYY, h:mm:ss a')}</ListItem.Subtitle>
                     <ListItem.Subtitle style={{fontSize:scale(16)}} allowFontScaling={true} numberOfLines={1} adjustsFontSizeToFit={true}>End Time: {moment(item.end_time).format('MMMM Do YYYY, h:mm:ss a')}</ListItem.Subtitle>
                     <ListItem.Subtitle style={{fontSize:scale(12)}} allowFontScaling={true} numberOfLines={1} adjustsFontSizeToFit={true}>recording length: {convertTimestampsToDays(item.start_time,item.end_time) + " days," + 
                     convertTimestampsToHours(item.start_time,item.end_time) + " hours," + convertTimestampsToMinutes(item.start_time,item.end_time) + " minutes," + convertTimestampsToSeconds(item.start_time,item.end_time) + " seconds"}</ListItem.Subtitle>
                     </ListItem.Content>
                 </ListItem>
        )
     }
   

     function NoBiometricsComponent(){
        return(
          <View style={{flex:1,alignItems:"center",justifyContent:"center",alignSelf:"center",margin:scale(10),marginTop:"55%"}}>
              <Text style={{color:"grey",fontSize:scale(24),textAlign:"center",alignSelf:"center",marginBottom:scale(10)}}>Patient {remoteUserManager.getRemoteUser_firstName} {remoteUserManager.getRemoteUser_lastName()} has no medical data recorded</Text>
              <Text style={{color:"grey",fontSize:scale(14),textAlign:"center",alignSelf:"center",marginBottom:scale(10)}}>Request medical data</Text>
             
          </View>
        )
      }
    return (
        <View style={{flex:1,backgroundColor:"#000000"}}>
           {hasSelectedABatch === true?<LoadingSpinner/>:<SafeAreaView style={{flex:1}}>
            <CentreAIBack navigation ={props.navigation}/>
            <View style={{flexDirection:'row',width:'90%',alignSelf:'center',justifyContent:'center',alignContent:'center',alignItems:'center'}}>
              <Text numberOfLines={1} adjustsFontSizeToFit={true} style={{color:"white",width:"60%",fontSize:scale(24),textAlign:"right",alignSelf:"center"}}>{remoteUserManager.getRemoteUser_firstName} {remoteUserManager.getRemoteUser_lastName()} Biometrics</Text>
              {props.provider_patient_recording_list.includes(props.remoteUser.ass_id)?<Button 
                      TouchableComponent={TouchableOpacity}
                      buttonStyle={{backgroundColor:"#E8615A",width:"65%",marginLeft:"1%", height:scale(52),borderRadius:scale(10),elevation:scale(200),alignItems:"center",justifyContent:'center',
                      shadowColor:"#000",shadowOffset:{width:scale(0),height:scale(2)},
                      shadowOpacity:0.1,shadowRadius:scale(2) ,elevation:scale(2),alignSelf:"center"}}
                      title="Live ECG"
                      titleStyle={{color:"white",fontSize:scale(16)}}
                      onPress={()=>{
                                const userSocket = SocketHelperSingleton.getServerSocketSingleton();

                                if(userSocket instanceof ECGMedicalDataStreamerClass)userSocket.disconnectFromSocket()

                                const {providerProfile,ass_id} = props.route.params
                                 list_patients_for_provider(props.token).then((patients)=>{
                                 const {profile} =  patients.find((patient)=>{
                                    return patient.ass_id === ass_id;
                                  })
                                  const {notification_ids} = profile
                                  providerProfile["patient_noti_ids"] = notification_ids

                                  SocketHelperSingleton.setServerSingletion(new ECGMedicalDataStreamerClass(ass_id,providerProfile))
              
                                props.navigation.navigate("DashboardScreens") 
                                setHasSelectedABatch(false)
                                })
                                setHasSelectedABatch(true)
                                
                        
                      }}/>:<></>}
                  
            </View>
            <FlatList
                  data={biometrics}
                  onRefresh={()=>{
                    setIsrefreshing(true)
                  }}
                  refreshing={refreshingData}
                  renderItem={renderElement}
                  showsVerticalScrollIndicator={false}
                  showsHorizontalScrollIndicator={false}
                  style={{margin:scale(10),height:"80%"}}
                  ListEmptyComponent={loadingData === true?<LoadingShimmer/>:<NoBiometricsComponent/>}
                    />
                   
            </SafeAreaView>}
            
        </View>
    )
}

const mapStateToProps = state=>({
    remoteUser: state.remoteUserObject.currentRemoteUser,
    token: state.authRespObject.token,
    provider_patient_recording_list:state.firebasePushNotificationDataReducer.provider_patient_recording_list
    
})
export default connect(mapStateToProps,{
    get_remote_user_data,
    update_auth_state,
    add_patient_recording_associationID,
    remove_patient_recording_associationID
  })(BiometricsScreen)