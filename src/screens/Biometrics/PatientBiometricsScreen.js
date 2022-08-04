import React,{useEffect,useState} from 'react'
import { View, Text,FlatList,Animated } from 'react-native'
import { get_user_biometrics,list_user_biometrics_parts } from '../../apis/centrePatient/CentrePatient'
import {connect} from 'react-redux';
import { update_auth_state } from '../../redux/actions/AuthActions/authActions';
import {ListItem} from 'react-native-elements'
import moment from 'moment';
import { scale } from 'react-native-size-matters';
import { SafeAreaView } from 'react-native';
import CentreAIBack from '../../components/CentreAIBack';
import { convertTimestampsToDays, convertTimestampsToHours, convertTimestampsToMinutes, convertTimestampsToSeconds, filterDataByDescendingOrderOfDate } from '../../model/Utils/Tools';
import LoadingShimmer from '../../components/LoadingShimmer';
import LoadingSpinner from '../../components/LoadingSpinner';
import {Avatar,} from 'react-native-elements'
import { TouchableOpacity } from 'react-native-gesture-handler';
import DatePicker from 'react-native-date-picker'

function PatientBiometricsScreen(props) {
    const [data,setData] = useState([])
    const [filteredData,setFilteredData] = useState([])

    const [loadingData,setLoadingData] = useState(true)
    const [refreshingData,setIsrefreshing] = useState(false)
    const [hasSelectedABatch,setHasSelectedABatch] = useState(false)
    const [open, setOpen] = useState(false)
    const [date, setDate] = useState(new Date())

    useEffect(()=>{
     
        get_user_biometrics(props.token).then((result)=>{
          const sortedData = result.sort((a, b) => b.start_time - a.start_time)
            setData(sortedData)
            setFilteredData(sortedData)
            setLoadingData(false)
            if(refreshingData === true){
              setIsrefreshing(false)
            }
        })
       
    },[props.navigation,refreshingData])

    useEffect(()=>{
      const result = filterDataByDescendingOrderOfDate(data,Date.parse(date))
      setFilteredData(result)
    },[date])

    const  renderElement = ({item,i})=>{
      
        return(
                 <ListItem  key={i} bottomDivider containerStyle={{margin:scale(5),backgroundColor:"#DBE2E9",borderRadius:scale(10)}}
                 onPress={()=>{
                    list_user_biometrics_parts(props.token,item.sequence_id,).then((bio_parts)=>{
                      console.log(Object.keys(bio_parts))
                        props.navigation.navigate("PatientECGHistory",{bioparts: bio_parts,token:props.token})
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
              <View style={{flexDirection:'row',justifyContent:'center',width:'100%',}}>
                <Text style={{fontSize:scale(24),color:"white",marginRight:scale(10)}}>Recorded data</Text>
                  <TouchableOpacity onPress={()=>setOpen(true)}>
                  <Avatar 
                                source={require("../../assets/icons/filter.png")}
                                // containerStyle={{height:'90%'}}

                                size='small'
                                avatarStyle={{
                                  resizeMode:'contain',
                                  marginBottom:scale(5)
                                  
                                }}
                            
                              />    
                  </TouchableOpacity>
              </View>
              <FlatList
                          data={filteredData}
                          refreshing={refreshingData}
                          onRefresh={()=>{
                            setIsrefreshing(true)
                          }}
                          renderItem={renderElement}
                          showsVerticalScrollIndicator={false}
                          showsHorizontalScrollIndicator={false}
                          ListEmptyComponent={loadingData === true?<LoadingShimmer/>:<NoBiometricsComponent/>}
                      />
                     <DatePicker
                      modal
                      open={open}
                      date={date}
                      onConfirm={(date) => {
                        setOpen(false)
                        setDate(date)
                      }}
                      onCancel={() => {
                        setOpen(false)
                        setFilteredData([...data])
                      }}
                      is24hourSource='locale'
                      mode='date'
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
