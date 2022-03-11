import { View, Text,SafeAreaView, Pressable,Dimensions } from 'react-native'
import React, { memo, PureComponent, useEffect, useRef, useState } from 'react'
import CentreAIBack from '../../../../components/CentreAIBack'
import { connect } from 'react-redux'
import { update_auth_state } from '../../../../redux/actions/AuthActions/authActions'
import { updateMyPatientProfile } from '../../../../redux/ProviderRedux/Patient/actions/actions'
import { MyPatient } from '../../../../model/UserManagement/MyPatientProfile'
import { providerRequestModeltriggers } from '../../../../apis/modelTriggers/modelTriggers'
import { FlatGrid } from 'react-native-super-grid';
import { LineChart,Grid } from 'react-native-svg-charts'
import { scale } from 'react-native-size-matters'
import { ECGUtils } from '../../../../model/SignalComputation/utils'
import moment from 'moment'
import { TouchableOpacity } from 'react-native-gesture-handler'
import LoadingShimmer from '../../../../components/LoadingShimmer'
import {Avatar,Button} from 'react-native-elements'
import SlidingUpPanel from 'rn-sliding-up-panel';
import {RadioButton} from 'react-native-paper'
import { MainUserManagement } from '../../../../model/UserManagement/MainUserManagement'
import { get_user_profile, get_user_profile_assID } from '../../../../apis/userprofile/Profile'
import { store } from '../../../../redux'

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
      const filtered =  anomaliesList.filter((v,i)=>{
        if(selectedFilter === defaultFilter){
          return true;

        }
          return capitalizeFirstLetter(v.rhythm.toLowerCase()) === selectedFilter 

        

      })
      setFilteredAnomaliesList([...filtered])
    },[selectedFilter])

    function NoAnomalies(){
        return(
          <View style={{flex:1,alignItems:"center",justifyContent:"center",alignSelf:"center",margin:scale(10),marginTop:"55%"}}>
              <Text style={{color:"grey",fontSize:scale(24),textAlign:"center",alignSelf:"center",marginBottom:scale(10)}}>No Anomalies has been detected</Text>
              <Text style={{color:"grey",fontSize:scale(14),textAlign:"center",alignSelf:"center",marginBottom:scale(10)}}>Healthy patient</Text>
             
          </View>
        )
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
      setFilteredAnomaliesList([...data])
      setAnomaliesList([...data])
      setLoadingData(false)

      if(refreshingData === true){
        setIsrefreshing(false)
      }


      }
    const generateColor = () => {
        const colors = ['#F2668B','#025E73','#011F26','#026873','#03A688','#593E25','#F2C12E','#024959']
      const min = 0;
      const max = colors.length - 1
      const random = Math.floor(Math.random() * (max - min + 1) ) + min
        return colors[random];
      };
      
      function capitalizeFirstLetter(string) {
        return string.charAt(0).toUpperCase() + string.slice(1);
      }

    function AnomaliesGrid(){

        function Item (itemProps){
            const first5Seconds = ECGUtils.get_values_collected_at_time_x_in_number_batch([...itemProps.item.signal],5,10)
            const dateArray = itemProps.item.time.split(' ')
            const dateMinArray = dateArray[1].split(':')
            const itemDate =  moment(`${dateArray[0]} ${dateMinArray[0]}:${dateMinArray[1]}:${dateMinArray[2]}`).format('MMMM Do YYYY, h:mm:ss a')
            return (
               <TouchableOpacity onPress={()=>{
                   props.navigation.navigate('FocusAnomalyScreen',{
                       anamoly:itemProps.item
                   })
               }} style={{paddingTop:scale(10),paddingBottom:scale(10)}}>
                    <View style={{height:scale(140),backgroundColor:`${generateColor()}`}}>

                    <LineChart
                        style={{ height: '100%',borderWidth:scale(2),paddingLeft:'3%',paddingRight:'3%',borderRadius:scale(5) }}
                        data={itemProps.item.signal.slice(0,first5Seconds) }
                        svg={{ stroke: 'white' }}
                        contentInset={{ top: 20, bottom: 20 }}
                        key={JSON.stringify(itemProps.item.signal)}
                    >
                    <View style={{margin:'1%'}}>
                        <Text style={{color:'white',fontWeight:'bold',fontSize:scale(12)}}>{itemProps.item.rhythm}</Text>

                    </View>
                    </LineChart>
                    <Text numberOfLines={1} allowFontScaling={true} style={{color:'white',fontWeight:'bold',fontSize:scale(9),textAlign:'center'}}>{itemDate}</Text>

                </View>
               </TouchableOpacity>
            )
        }

        

        const MemoItem =  memo( Item )

        return (
                    <FlatGrid
        itemDimension={scale(120)}
        data={filteredAnomaliesList}
        refreshing={refreshingData}
        onRefresh={()=>{
            setIsrefreshing(true)
          }}
        initialNumToRender={10}
        ListEmptyComponent={loadingData === true?<LoadingShimmer/>:<NoAnomalies/>}

        renderItem={({ item }) => (
            
        <MemoItem item={item}/>
        
        )}
        />
        )
    }

    function FilterLabelledData(){
      const [checked, setChecked] = useState(selectedFilter);

      // '#AEF2AC':"#DCF2E3"
      return(
           <SlidingUpPanel ref={slidingPannelRef} allowDragging={false}
           height={Dimensions.get('screen').height * 0.80}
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

                <Button buttonStyle={{backgroundColor:'#8DC9AA'}} title='Filter' style={{alignSelf:'center',width:'40%',}} containerStyle={{marginTop:'10%'}} onPress={() => {
                  if(slidingPannelRef.current === undefined)return;
 
                  slidingPannelRef.current.hide()

                  setTimeout(()=>{
                    setSelectedFilter(`${checked}`)
                    setChecked(`${checked}`)

                  },600)
                  
                  

                }} />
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
                              // containerStyle={{height:'90%'}}

                              size='small'
                              avatarStyle={{
                                resizeMode:'contain',
                                marginBottom:scale(5)
                                
                              }}
                          
                            />    
                  </TouchableOpacity>
               </View>
               <AnomaliesGrid/>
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