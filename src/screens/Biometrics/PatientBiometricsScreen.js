import React,{useEffect,useState} from 'react'
import { View, Text,FlatList,Animated } from 'react-native'
import { get_user_biometrics,list_user_biometrics_parts } from '../../apis/centrePatient/CentrePatient'
import CentreAI from '../../components/CentreAI'
import {connect} from 'react-redux';
import { update_auth_state } from '../../redux/actions/AuthActions/authActions';
import LinearGradient from 'react-native-linear-gradient';
import { createShimmerPlaceholder } from 'react-native-shimmer-placeholder'
import {ListItem} from 'react-native-elements'
import moment from 'moment';
import { scale } from 'react-native-size-matters';
import { SafeAreaView } from 'react-native';
import CentreAIBack from '../../components/CentreAIBack';
import { convertTimestampsToDays, convertTimestampsToHours, convertTimestampsToMinutes, convertTimestampsToSeconds } from '../../model/Utils/Tools';
import LoadingShimmer from '../../components/LoadingShimmer';
import LoadingSpinner from '../../components/LoadingSpinner';

function PatientBiometricsScreen(props) {
    const [data,setData] = useState([])
    const [loadingData,setLoadingData] = useState(true)
    const [refreshingData,setIsrefreshing] = useState(false)
    const [hasSelectedABatch,setHasSelectedABatch] = useState(false)

    useEffect(()=>{
     
        get_user_biometrics(props.token).then((result)=>{
            setData(result.sort((a, b) => b.start_time - a.start_time))
            setLoadingData(false)
            if(refreshingData === true){
              setIsrefreshing(false)
            }
        })
       
    },[props.navigation,refreshingData])

    function renderElement({item,i}){
      
      const days = parseInt((item.end_time - item.start_time)/(1000 * 60 * 60 * 24))
      const hours = parseInt(Math.abs(item.end_time - item.start_time)/(1000 * 60 * 60) % 24)
      const minutes = parseInt(Math.abs(item.end_time - item.start_time) / (1000 * 60) % 60)
      const seconds = parseInt(Math.abs(item.end_time - item.start_time)/1000 % 60)
        return(
                 <ListItem  key={i} bottomDivider containerStyle={{margin:scale(5),backgroundColor:"#DBE2E9",borderRadius:scale(10)}}
                 onPress={()=>{
                   
                     
                    list_user_biometrics_parts(props.token,item.sequence_id,).then((bio_parts)=>{
                        // console.log("bio_parts",bio_parts)
                        // update_patient_biometric_parts(Object.values(bio_parts))
                        props.navigation.navigate("PatientHistoryScreen",{bioparts: bio_parts,token:props.token})
                        setHasSelectedABatch(false)

                    })
                    setHasSelectedABatch(true)

                 }}> 
                     <ListItem.Content >
                     <ListItem.Title style={{fontSize:scale(20),fontWeight:'900'}}>{moment(item.start_time).format('dddd Do YYYY')}</ListItem.Title>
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
                           <Text style={{color:"grey",fontSize:scale(24),textAlign:"center",alignSelf:"center",marginBottom:scale(10)}}>There is no medical data recorded</Text>

             
          </View>
        )
      }

    return (
        <View style={{flex:1,backgroundColor:"black"}}>
          {hasSelectedABatch === true?<LoadingSpinner/>:
            <SafeAreaView style={{flex:1}}>
            <CentreAIBack navigation ={props.navigation}/>
              <Text style={{fontSize:scale(24),color:"white",alignSelf:"center"}}>Recorded data</Text>
              <FlatList
                          data={data}
                          refreshing={refreshingData}
                          onRefresh={()=>{
                            setIsrefreshing(true)
                          }}
                          renderItem={renderElement}
                          showsVerticalScrollIndicator={false}
                          showsHorizontalScrollIndicator={false}
                          ListEmptyComponent={loadingData === true?<LoadingShimmer/>:<NoBiometricsComponent/>}
                      />
            </SafeAreaView>
          }
        </View>
    )
}
const mapStateToProps =(state)=>({
    token:state.authRespObject.token
})
export default connect (mapStateToProps,{update_auth_state})(PatientBiometricsScreen)
