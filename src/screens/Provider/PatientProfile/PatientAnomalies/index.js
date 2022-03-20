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
import SlidingUpPanel from 'rn-sliding-up-panel';
import {RadioButton} from 'react-native-paper'
import { MainUserManagement } from '../../../../model/UserManagement/MainUserManagement'
import { get_user_profile, get_user_profile_assID } from '../../../../apis/userprofile/Profile'
import { store } from '../../../../redux'
import AnomaliesGrid from './components/AnomaliesList'
import moment from 'moment'
import DatePicker from 'react-native-date-picker'


 function MyPatientAnomaliesScreen(props) {
  const defaultFilter = capitalizeFirstLetter('All'.toLowerCase())
      
     const [filteredAnomaliesList,setFilteredAnomaliesList] = useState([])
     const [anomaliesList,setAnomaliesList] = useState([])
     const [loadingData,setLoadingData] = useState(true)
     const [refreshingData,setIsrefreshing] = useState(false)
     const [filters,setFilters] = useState([defaultFilter])
     const [selectedFilter,setSelectedFilter] = useState(defaultFilter)

 
    const patient = new MyPatient()

    let slidingPannelRef = useRef()

    useEffect(()=>{
      const mainUserManagemnt = new MainUserManagement(store.getState().userDataStorageObject.userProfile)
      const isProvider = mainUserManagemnt.getUserType() === 'Provider'?true:false
      if(isProvider){
          providerRequestModeltriggers(patient.getAssID(),props.token).then((result)=>{
            updateTheUIWithResul(result)
        }).catch((err)=>{
            console.log('MyPatientAnomaliesScreen',err)
        })
      }else{
          get_user_profile_assID(props.token).then((ass_id)=>{
          return providerRequestModeltriggers(ass_id).then((result)=>{
              updateTheUIWithResul(result)
          }).catch((err)=>{
              console.log('MyPatientAnomaliesScreen',err)
          })
        })
      }
        
    },[props.navigation,refreshingData])

    useEffect(()=>{
      let result = [];
      // console.log('original',filteredAnomaliesList.length)
      if(`${defaultFilter}`.toLowerCase() === `${selectedFilter}`.toLowerCase()){
        result = [...anomaliesList]

      }else{  
        for(let i = 0; i < anomaliesList.length; i++){
          let currentAnamolyType = `${anomaliesList[i].rhythm}`.toUpperCase() 
          let currentSelectedFilter = `${selectedFilter}`.toUpperCase()
  
          if(currentAnamolyType === currentSelectedFilter.toUpperCase()){
          //  console.log('currentAnamolyType',currentAnamolyType === currentSelectedFilter.toUpperCase())
            result.push(anomaliesList[i])
  
          }
        }
      }
      console.log('Original_MyPatientAnomaliesScreen',result.length)

      setFilteredAnomaliesList(sortDateByDescendingOrder(result))
    },[selectedFilter])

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
            filters.push( capitalizeFirstLetter(data[i].rhythm.toLowerCase()) )
          }

        }
        setFilters([...filters])
      setFilteredAnomaliesList(sortDateByDescendingOrder([...data]))
      setAnomaliesList([...data])
      setLoadingData(false)

      if(refreshingData === true){
        setIsrefreshing(false)
      }


      }
  
   

    function FilterLabelledData(){
      const [checked, setChecked] = useState(selectedFilter);
      const [date, setDate] = useState(new Date())
      const [open, setOpen] = useState(false)
    

      return(
           <SlidingUpPanel ref={slidingPannelRef} allowDragging={false}
           height={Dimensions.get('screen').height * 0.70}
           draggableRange={{top:Dimensions.get('screen').height * 0.50,bottom:0}}
           friction={10}
           >
              <View style={{flex:1,backgroundColor:'#0D0D0D'}}>
                <Text allowFontScaling={true} numberOfLines={1} style={{textAlign:'center',fontSize:scale(20),fontWeight:'bold',padding:scale(10),marginBottom:'3%',color:'white',borderRadius:scale(15)}}>Choose Anomalies</Text>

                <View>
                      {filters.map((v,i)=>{
                        return(
                          <TouchableOpacity style={{flexDirection:'row',width:'90%'}} onPress={() => setChecked(v)}>
                                <Text allowFontScaling={true} numberOfLines={1} style={{textAlign:'left',fontSize:scale(15),padding:scale(10),
                                marginBottom:'3%',color:'white',borderRadius:scale(15),width:'70%'}}>{v}</Text>

                             <RadioButton
                              value={`${v}`}
                              status={ checked === v ? 'checked' : 'unchecked' }
                              onPress={() => setChecked(v)}
                              color='#FAFAFA'
                              uncheckedColor='white'
                            />
                          </TouchableOpacity>
                        )
                      })}
                </View>

               <View style={{flexDirection:'row',justifyContent:'space-around',height:'100%'}}>
               <Button buttonStyle={{backgroundColor:'grey'}} title='Date' style={{alignSelf:'center',flex:1,padding:'10%',width:'100%'}} containerStyle={{marginTop:'10%',}} onPress={() =>setOpen(true)}/>

                  <Button buttonStyle={{backgroundColor:'#8DC9AA'}}  title='Done' style={{alignSelf:'center',flex:1,padding:'10%',width:'100%'}} containerStyle={{marginTop:'10%'}} onPress={() => {
                      if(slidingPannelRef.current === undefined)return;
    
                      slidingPannelRef.current.hide()

                      setTimeout(()=>{
                        setSelectedFilter(`${checked}`)
                        setChecked(`${checked}`)

                      },600)
                      
                      

                    }} />
               </View>
                 <DatePicker
                 
                    style={{height:scale(30)}}
                    modal
                    open={open}
                    date={date}
                    onConfirm={(date) => {
                      setOpen(false)
                      setDate(date)
                    }}
                    onCancel={() => {
                      setOpen(false)
                    }}
                  />
              </View>
          </SlidingUpPanel>
       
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
               <AnomaliesGrid props={props} filteredAnomaliesList={filteredAnomaliesList} 
                        refreshingData={refreshingData} setIsrefreshing={setIsrefreshing} loadingData={loadingData} selectedFilter={selectedFilter}/>
               <FilterLabelledData/>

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