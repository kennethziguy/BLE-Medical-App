import { View, Text,SafeAreaView, Pressable,Dimensions } from 'react-native'
import React, { memo, PureComponent, useEffect, useRef, useState,useCallback, useMemo } from 'react'
import CentreAIBack from '../../../../components/CentreAIBack'
import { connect } from 'react-redux'
import { update_auth_state } from '../../../../redux/actions/AuthActions/authActions'
import { updateMyPatientProfile } from '../../../../redux/ProviderRedux/Patient/actions/actions'
import { MyPatient } from '../../../../model/UserManagement/MyPatientProfile'
import { providerRequestModeltriggers } from '../../../../apis/modelTriggers/modelTriggers'
import { scale } from 'react-native-size-matters'
import { TouchableOpacity } from 'react-native-gesture-handler'
import {Avatar,Button} from 'react-native-elements'
import {RadioButton} from 'react-native-paper'
import { MainUserManagement } from '../../../../model/UserManagement/MainUserManagement'
import { get_user_profile, get_user_profile_assID } from '../../../../apis/userprofile/Profile'
import { store } from '../../../../redux'
import AnomaliesSectionList from './components/AnomaliesList'
import moment from 'moment'
import FilterLabeledData from './components/Filter'
import { FilterAnomalyList } from './components/Filter/FilterAnomalyList'


 function MyPatientAnomaliesScreen(props) {
  const defaultFilter = capitalizeFirstLetter('ALL')
      
     const [filteredAnomaliesList,setFilteredAnomaliesList] = useState([])
     const [anomaliesList,setAnomaliesList] = useState([])
     const [loadingData,setLoadingData] = useState(true)
     const [refreshingData,setIsrefreshing] = useState(true)
     const [filters,setFilters] = useState([defaultFilter])
     const [selectedFilter,setSelectedFilter] = useState({
       type:defaultFilter
     })
     let slidingPannelRef = useRef()
     const [assID,setAssID] = useState()

 
    const patient = new MyPatient()


    useEffect(()=>{
      const mainUserManagemnt = new MainUserManagement(store.getState().userDataStorageObject.userProfile)
      const isProvider = mainUserManagemnt.getUserType() === 'Provider'?true:false
      if(isProvider && refreshingData){
          providerRequestModeltriggers(patient.getAssID(),props.token).then((result)=>{
            updateTheUIWithResul(result)
            setAssID(patient.getAssID())
        }).catch((err)=>{
            console.log('MyPatientAnomaliesScreen',err)
        })
      }else if(refreshingData && isProvider === false){
          get_user_profile_assID(props.token).then((ass_id)=>{
          return providerRequestModeltriggers(ass_id).then((result)=>{
              updateTheUIWithResul(result)
              setAssID(ass_id)

          }).catch((err)=>{
              console.log('MyPatientAnomaliesScreen',err)
          })
        })
      }
        
    },[props.navigation,refreshingData])

    useEffect(()=>{
      
      FilterAnomalyList.filter(sortDateByDescendingOrder([...anomaliesList])).then((filteredList)=>{
        setFilteredAnomaliesList(filteredList)
      }).catch((err)=>{
        setFilteredAnomaliesList([])
      })
    },[selectedFilter,anomaliesList])

    function capitalizeFirstLetter(string) {
      return string.charAt(0).toUpperCase() + string.slice(1);
    }
   
    function getStringDateTimeStamp(timeString){
      const dateArray =timeString.split(' ')
      const dateMinArray = dateArray[1].split(':')
      const itemDate =  moment(`${dateArray[0]} ${dateMinArray[0]}:${dateMinArray[1]}:${dateMinArray[2]}`).format('MMMM DD YYYY, h:mm:ss a')
      const result =  Date.parse(itemDate)
      return result
    }
    function sortDateByDescendingOrder(unSortedArray = []){
    return  unSortedArray.sort((a, b) =>  getStringDateTimeStamp(b.time) - getStringDateTimeStamp(a.time))
    } 
      function updateTheUIWithResul(result){
        const {model_data} = result;
        const data = Object.values(model_data)
        //store model labels
        for(let i = 0; i < data.length; i++){
          if( !filters.includes(capitalizeFirstLetter(data[i].rhythm.toLowerCase())) ){
            const rythm = data[i].rhythm === 'Normal'? 'PVC':data[i].rhythm 
            const result = rythm.toUpperCase()
            if(!filters.includes(result))filters.push(result)

          }

        }
        
        setFilters([...filters])
      setAnomaliesList([...data])
      setLoadingData(false)

        setIsrefreshing(false)
      


      }
  
   
      function AnomaliesCount(){
        return(
          <View
          style={{width:'95%',padding:scale(10),borderRadius:scale(10),alignSelf:'center',marginTop:'5%',alignContent:'center',alignItems:'center',backgroundColor:'rgba(20,38,78,200)'}}>
          <Text style={{color:'white',width:'100%',fontWeight:'900',fontSize:scale(20),textAlign:'left'}}> Health Status</Text>
         
          <View style={{marginTop:scale(20),width:'100%'}}>
              <Text style={{color:'white',width:'100%',fontWeight:'300',fontSize:scale(12),textAlign:'left'}}> This patient has had 5 PVC</Text>
          </View>
    
        </View>
        )
      }
    
    
  return (
    <View style={{flex:1,backgroundColor:"#000000"}}>
           <SafeAreaView style={{flex:1,alignItems:'center'}} >
               <CentreAIBack navigation={props.navigation}/>
               <View style={{flexDirection:'row',alignSelf:'center',alignItems:'center'}}>
                  <Text allowFontScaling={true} numberOfLines={1} style={{textAlign:'center',fontSize:scale(24),fontWeight:'bold',padding:scale(10),marginBottom:'3%',color:'white',borderRadius:scale(15)}}>Heart Anomalies</Text>
                  <TouchableOpacity style={{alignSelf:'center',}} onPress={()=>{
                    if(slidingPannelRef.current === undefined)return;

                    slidingPannelRef.current.show()
                  }}>
                      <Avatar 
                              source={require("../../../../assets/icons/filter.png")}
                              size='small'
                              avatarStyle={{
                                resizeMode:'contain',
                                marginBottom:scale(5)
                                
                              }}
                          
                            />    
                  </TouchableOpacity>
               </View>
               <AnomaliesSectionList props={props} assID={assID} filteredAnomaliesList={filteredAnomaliesList} 
                        refreshingData={refreshingData} setIsrefreshing={setIsrefreshing} loadingData={loadingData} selectedFilter={selectedFilter}/>
               <FilterLabeledData navigation={props.navigation} selectedFilter={selectedFilter} setSelectedFilter={setSelectedFilter} filters={filters} slidingPannelRef={slidingPannelRef}/>
              </SafeAreaView>
    </View>
  )
}

const mapStateToProps = state=>({
token: state.authRespObject.token,
myPatientProfile:state.myPatientReducer.myPatientProfile,

})
export default connect(mapStateToProps,{
    update_auth_state,
    updateMyPatientProfile,

})(MyPatientAnomaliesScreen)