import { View, Text,SafeAreaView, Pressable } from 'react-native'
import React, { memo, PureComponent, useEffect, useState } from 'react'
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


 function MyPatientAnomaliesScreen(props) {
     const [listOfAnomalies,setListOfAnomalies] = useState([])
     const [loadingData,setLoadingData] = useState(true)
     const [refreshingData,setIsrefreshing] = useState(false)
    const patient = new MyPatient()
    useEffect(()=>{
        providerRequestModeltriggers(patient.getAssID(),props.token).then((result)=>{
            const {model_data} = result;
            // console.log('Object.keys(model_data)',Object.values(model_data))
           setListOfAnomalies(Object.values(model_data))
           setLoadingData(false)
           if(refreshingData === true){
            setIsrefreshing(false)
          }

        }).catch((err)=>{
            console.log('MyPatientAnomaliesScreen',err)
        })
    },[props.navigation,refreshingData])

    function NoAnomalies(){
        return(
          <View style={{flex:1,alignItems:"center",justifyContent:"center",alignSelf:"center",margin:scale(10),marginTop:"55%"}}>
              <Text style={{color:"grey",fontSize:scale(24),textAlign:"center",alignSelf:"center",marginBottom:scale(10)}}>No Anomalies has been detected</Text>
              <Text style={{color:"grey",fontSize:scale(14),textAlign:"center",alignSelf:"center",marginBottom:scale(10)}}>Healthy patient</Text>
             
          </View>
        )
      }
    const generateColor = () => {
        const colors = ['#F2668B','#025E73','#011F26','#026873','#03A688','#593E25','#F2C12E','#024959']
      const min = 0;
      const max = colors.length - 1
      const random = Math.floor(Math.random() * (max - min + 1) ) + min
        return colors[random];
      };
      

    function AnomaliesGrid(){

        function Item (itemProps){
            const first5Seconds = ECGUtils.get_values_collected_at_time_x_in_number_batch(itemProps.item.signal,5,10)
            return (
               <TouchableOpacity onPress={()=>{
                   props.navigation.navigate('FocusAnomalyScreen',{
                       anamoly:itemProps.item
                   })
               }}>
                    <View style={{height:scale(140),backgroundColor:`${generateColor()}`}}>

                    <LineChart
                        style={{ height: '100%',borderWidth:scale(2),paddingLeft:'3%',paddingRight:'3%',borderRadius:scale(5) }}
                        data={itemProps.item.signal.splice(0,first5Seconds) }
                        svg={{ stroke: 'white' }}
                        contentInset={{ top: 20, bottom: 20 }}
                        key={JSON.stringify(itemProps.item.signal)}
                    >
                    <View style={{margin:'1%'}}>
                        <Text style={{color:'white',fontWeight:'bold',fontSize:scale(12)}}>{itemProps.item.rhythm}</Text>

                    </View>
                    </LineChart>

                </View>
               </TouchableOpacity>
            )
        }

        const MemoItem =  memo( Item )

        return (
                    <FlatGrid
        itemDimension={scale(120)}
        data={listOfAnomalies}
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
  
  return (
    <View style={{flex:1,backgroundColor:"#000000"}}>
           <SafeAreaView style={{flex:1,alignItems:'center'}} >
               <CentreAIBack navigation={props.navigation}/>
               <Text allowFontScaling={true} numberOfLines={1} style={{textAlign:'center',fontSize:scale(24),fontWeight:'bold',padding:scale(10),marginBottom:'3%',color:'white',borderRadius:scale(15)}}>Heart Anomalies</Text>
               <AnomaliesGrid/>
               </SafeAreaView>
    </View>
  )
}

const mapStateToProps = state=>({
token: state.authRespObject.token,
myPatientProfile:state.myPatientReducer.myPatientProfile
})
export default connect(mapStateToProps,{
    update_auth_state,
    updateMyPatientProfile
})(MyPatientAnomaliesScreen)