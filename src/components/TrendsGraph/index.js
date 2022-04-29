import React,{useState,useEffect} from 'react';
import { View, Text, Image,ScrollView,Dimensions,TouchableOpacity } from 'react-native';
import { Divider,Overlay,Button } from 'react-native-elements';
import {MainUserManagement} from "../../model/UserManagement/MainUserManagement"
import {store_user_information} from '../../redux/actions/UserDataStorageActions/actions'
import {RemoteUserManagement} from "../../model/UserManagement/RemoteUserManagement"
import {get_remote_user_data} from '../../redux/actions/RemoteUserData/actions'
import { update_internet_state } from '../../redux/actions/AppState/actions';
import NoInternetModal from '../NoInternetModal';
import { LineChart, } from 'react-native-chart-kit'
import {connect} from 'react-redux'
import {updateUserSettings} from '../../redux/actions/UserDataStorageActions/actions'
import UsersControlMenu from '../UsersControlMenu';
import CentreAI from '../CentreAI';
import { scale } from 'react-native-size-matters';
import { SafeAreaView } from 'react-native';
import CentreAIBack from '../CentreAIBack';
import { update_auth_state } from '../../redux/actions/AuthActions/authActions';
import { TrendsDataManager } from './model';
import * as TrendsAPI from '../../apis/trends'
import {Avatar} from 'react-native-elements'
import RefreshSVG from '../../assets/icons/RefreshSVG'
function TrendsComponent(props)   {

    const NO_TRENDS =   {
        data: [0,0,0,0,0,0,0],
        color: (opacity = 1) => `rgba(134, 65, 244, ${opacity})`, // optional
        strokeWidth: 2 // optional
      }
    const userManager= new MainUserManagement(props.userProfile)
    const remoteUserManager= new RemoteUserManagement(props.remoteUser)
    const [trendsData,setTrendsData]= useState([])
    const [refresh,setRefresh] = useState(false)

    const DAYS_OF_THE_WEEK = ["Mon", "Tue", "Wed", "Thur", "Fri", "Sat","Sun"]

    useEffect(()=>{
        TrendsAPI.getTrends(props.token,userManager.getUserType() === "Patient"?props.userProfile.ass_id:remoteUserManager.getAssociationId()).then((data)=>{
            const trendsDataManager = new TrendsDataManager(data)
        console.log('TrendsGraph',data)
            setTrendsData([
                trendsDataManager.getPVCCount(),
                trendsDataManager.getAFIBCount()
            ])
        }).catch((err)=>{
            console.log('vvvvvvvvvvvv',err)
        })

    },[refresh])
   

    function RefreshTrends(){
        return(
            <TouchableOpacity style={{alignSelf:'center',position:'absolute',top:'-1%',left:'70%',marginTop:scale(5),zIndex:2,padding:'10%'}} onPress={()=>{
               setRefresh(!refresh)
              }}>
                  <RefreshSVG height={scale(15)} width={scale(15)} fill='#737373'/>
              </TouchableOpacity>
        )
    }

  

    return (
        <View style={{flex:1}}>
            <RefreshTrends/>
              <ScrollView style={{flexGrow:1,marginBottom:'10%'}} horizontal={false}>
                   
                   {
                      trendsData.length>0? trendsData.map((v,i)=>{
                           console.log(v)
                           const {legend,dataset} = v
                           console.log(dataset)
                           return(
                               <LineChart
                               data={{
                                 labels: DAYS_OF_THE_WEEK,
                                 datasets: [dataset],
                                 legend:[legend]
                               }}
                               width={Dimensions.get("window").width} // from react-native
                               height={scale(150)}
                               yAxisInterval={1} // optional, defaults to 1
                               chartConfig={{
                                 color: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
                                 labelColor: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
                                 style: {
                                   borderRadius: 16
                                 },
                                 propsForDots: {
                                   r: "6",
                                   strokeWidth: "2",
                                   stroke: "#ffa726"
                                 }
                               }}
                               style={{
                                 marginVertical: 8,
                                 borderRadius: 16
                               }}
                             />                    )
                       }): <LineChart
                       data={{
                         labels: DAYS_OF_THE_WEEK,
                         datasets: [NO_TRENDS],
                       }}
                       width={Dimensions.get("window").width} // from react-native
                       height={scale(150)}
                       yAxisInterval={1} // optional, defaults to 1
                       chartConfig={{
                         color: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
                         labelColor: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
                         style: {
                           borderRadius: 16
                         },
                         propsForDots: {
                           r: "6",
                           strokeWidth: "2",
                           stroke: "#ffa726"
                         }
                       }}
                       style={{
                         marginVertical: 8,
                         borderRadius: 16
                       }}
                     />      
                   }
       
       
                    </ScrollView>
        </View>
    )
}
const mapStateToProps = (state)=>({
    userSettings :state.userDataStorageObject.userSettings,
    userProfile:state.userDataStorageObject.userProfile,
    remoteUser: state.remoteUserObject.currentRemoteUser,
    hasInternet: state.appStateObject.hasInternet,
    token: state.authRespObject.token,

})
export default connect(mapStateToProps,{
    updateUserSettings,
    store_user_information,
    get_remote_user_data,
    update_internet_state,
    update_auth_state
})(TrendsComponent)