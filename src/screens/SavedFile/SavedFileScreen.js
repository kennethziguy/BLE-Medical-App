import React,{useState,useEffect} from 'react'
import { View, Text,FlatList,Animated,SafeAreaView,TouchableOpacity } from 'react-native'
import CentreAI from '../../components/CentreAI'
import {Avatar,ListItem} from 'react-native-elements'
import { get_patient_biometrics, list_user_biometrics_parts } from '../../apis/centreProvider/CentreProvider'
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
import { ECGMedicalDataStreamer, ECGMedicalDataStreamerClass } from '../../model/MedicalDataStreamer'
import {Button,} from 'react-native-elements'
import { store } from '../../redux'
import { deleteCurrentFile, listFiles, listSnapshots, readCurrentFile, readCurrentSnapshot, shareDataFile } from '../../model/ShareData/SnapPVC'
import { Icon } from 'react-native-elements'
import LoadingSpinner from '../../components/LoadingSpinner'

 function SavedFilesScreen(props) {
    const remoteUserManager= new RemoteUserManagement(props.remoteUser)
    
    const [biometrics,setBiometrics] = useState([])
    const [loadingData,setLoadingData] = useState(true)
    const [refreshingData,setIsrefreshing] = useState(false)
    const [hasSelectedABatch,setHasSelectedABatch] = useState(false);
    const [isPatientStreaming,setIsPatientStreaming] = useState(true)

    useEffect(()=>{

        listSnapshots().then((snapshots)=>{
          setBiometrics(snapshots.sort((a, b) => b.convert_ingest_time_to_timestamp() - a.convert_ingest_time_to_timestamp()))
          setLoadingData(false)
          if(refreshingData === true){
            setIsrefreshing(false)
          }
      }).catch(()=>{
          setBiometrics([])
      })
 
       
    },[props.navigation,refreshingData,loadingData])
    
  
    

    function renderElement({item,i}){
     
        return(
                 <ListItem  key={i} bottomDivider containerStyle={{margin:scale(5),backgroundColor:"#DBE2E9",borderRadius:scale(10)}}> 
                     <ListItem.Content >
                     <ListItem.Title numberOfLines={1} style={{fontSize:scale(20),fontWeight:'900'}} allowFontScaling={true} adjustsFontSizeToFit={true}>On {item.get_ingest_time()}</ListItem.Title>
                        <View style={{flexDirection:'row',justifyContent:'flex-end',paddingLeft:scale(10)}}>
                            <Icon
                                name='delete'
                                type='MaterialIcons'
                                color='#5B9880'
                                size={scale(25)}
                                iconStyle={{padding:scale(5)}}
                                style={{flex:1,margin:scale(5),color:'white',justifyContent:"center",textAlignVertical:"center",textAlign:"center",}}
                                onPress={()=>{
                                    // deleteCurrentFile(item.getFilePath()).finally(()=>{
                                    //     setLoadingData(true)
                                    // })
                                    
                                }}
                                />
                                 <Icon
                                name='share'
                                type='MaterialIcons'
                                color='#5B9880'
                                size={scale(25)}
                                iconStyle={{padding:scale(5)}}
                                style={{flex:1,margin:scale(5),color:'white',justifyContent:"center",textAlignVertical:"center",textAlign:"center",}}
                                onPress={()=>{
                                    shareDataFile(item.get_snap_id(),item.convert_ingest_time_to_timestamp()).then((sucess)=>{
                                    }).finally(()=>{
                                        setLoadingData(true)
                                    })
                                    
                                }}
                                />
                                 <Icon
                                  name='eye'
                                  type='entypo'
                                  color='#5B9880'
                                  size={scale(25)}
                                  iconStyle={{padding:scale(5)}}
                                  style={{flex:1,margin:scale(5),color:'white',justifyContent:"center",textAlignVertical:"center",textAlign:"center",}}
                                  onPress={()=>{
                                    readCurrentSnapshot(item.get_snap_id()).then((data)=>{
                                      props.navigation.navigate("ViewDataSnapshotsScreen",{data:data})
                                      setHasSelectedABatch(false)
                                    }).catch((err)=>{
                                      console.log("SNAPSHOT ERROR mmmm",err)
                                    })
                                   
                                      setHasSelectedABatch(true)
                                      
                                  }}
                                  />
                        </View>
                     </ListItem.Content>
                 </ListItem>
        )
     }
   

     function NoBiometricsComponent(){
        return(
          <View style={{flex:1,alignItems:"center",justifyContent:"center",alignSelf:"center",margin:scale(10),marginTop:"55%"}}>
              <Text style={{color:"grey",fontSize:scale(24),textAlign:"center",alignSelf:"center",marginBottom:scale(10)}}>No data snapshot is yet ready to be shared</Text>
          </View>
        )
      }
    return (
        <View style={{flex:1,backgroundColor:"#000000"}}>
          {hasSelectedABatch?<LoadingSpinner/>:<SafeAreaView style={{flex:1}}>
            <CentreAIBack navigation ={props.navigation}/>
            <View style={{flexDirection:'row',width:'90%',alignSelf:'center',justifyContent:'center',alignContent:'center',alignItems:'center'}}>
              <Text numberOfLines={1} adjustsFontSizeToFit={true} style={{color:"white",width:"60%",fontSize:scale(24),textAlign:"right",alignSelf:"center"}}>Saved Data Snapshots</Text>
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
    token: state.authRespObject.token
})
export default connect(mapStateToProps,{
    get_remote_user_data,
    update_auth_state
  })(SavedFilesScreen)