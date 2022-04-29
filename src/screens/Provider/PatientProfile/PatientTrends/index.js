import React,{useEffect, useState} from 'react';
import { View, Text, Image,ScrollView,Dimensions,TouchableOpacity } from 'react-native';
import { Divider,Overlay,Button } from 'react-native-elements';
import {MainUserManagement} from "../../../../model/UserManagement/MainUserManagement"
import {store_user_information} from '../../../../redux/actions/UserDataStorageActions/actions'
import {RemoteUserManagement} from "../../../../model/UserManagement/RemoteUserManagement"
import {get_remote_user_data} from '../../../../redux/actions/RemoteUserData/actions'
import { update_internet_state } from '../../../../redux/actions/AppState/actions';
import NoInternetModal from '../../../../components/NoInternetModal';
import { LineChart, XAxis, YAxis } from 'react-native-svg-charts'
import {connect} from 'react-redux'
import {updateUserSettings} from '../../../../redux/actions/UserDataStorageActions/actions'
import UsersControlMenu from '../../../../components/UsersControlMenu';
import CentreAI from '../../../../components/CentreAI';
import { scale } from 'react-native-size-matters';
import { SafeAreaView } from 'react-native';
import CentreAIBack from '../../../../components/CentreAIBack';
import { TrendsDataManager } from '../../../Trends/model';
import { update_auth_state } from '../../../../redux/actions/AuthActions/authActions';
import { getTrends } from '../../../../apis/trends';
import TrendsGraph from '../../../../components/TrendsGraph';

function MyPatientTrendsScreen(props)   {

    const userManager= new MainUserManagement(props.userProfile)
    const remoteUserManager= new RemoteUserManagement(props.remoteUser)
    const trendsDataManager = new TrendsDataManager()

    const [dashboardSettingsList,setDashboardSettings] = useState(props.userSettings)
    const [visible, setVisible] = useState(false);
    const [noInternetConnection,setNoInternetConnection] = useState(!props.hasInternet)
    const [helpMessageVisible,setHelpMessageVisible] = useState(false)
    const [hasTrends,setHasTrends] = useState(false)

    useEffect(()=>{
        getTrends(props.token,userManager.getUserType() === "Patient"?props.userProfile.ass_id:remoteUserManager.getAssociationId()).then((data)=>{
            trendsDataManager.setJsonTrends(data)
            setHasTrends(true)
        }).catch((err)=>{
            console.log('vvvvvvvvvvvv',err)
        })

    },[props.navigation])
    const Months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun","Jul"]
   
    const data = [
        {
            data: [
                Math.random() * 100,
                Math.random() * 100,
                Math.random() * 100,
                Math.random() * 100,
                Math.random() * 100,
                Math.random() * 100,

            ],
            svg: { stroke: `#00A1E0`, strokeWidth: 2, },
        },
        {
            data: [
                Math.random() * 100,
                Math.random() * 100,
                Math.random() * 100,
                Math.random() * 100,
                Math.random() * 100,
                Math.random() * 100
                ],
            svg: { stroke: `#9C92B0`, strokeWidth: 2, },
        },
        {
            data: [
                Math.random() * 100,
                Math.random() * 100,
                Math.random() * 100,
                Math.random() * 100,
                Math.random() * 100,
                Math.random() * 100
                ],
            svg: { stroke: `#E3A69F`, strokeWidth: 2, },
        },
        {
            data: [
                Math.random() * 100,
                Math.random() * 100,
                Math.random() * 100,
                Math.random() * 100,
                Math.random() * 100,
                Math.random() * 100
                ],
            svg: { stroke: `#8DC9AA`, strokeWidth: 2, },
        },
    ]

    function HelpMessage(){
        return (
            <Overlay isVisible={helpMessageVisible} onBackdropPress={toggleOverlayHelpMessage} overlayStyle={{backgroundColor:"#D9D9D9"}}>
                <View style={{margin:scale(10)}}> 
                    <Text style={{alignSelf:"center",fontSize:scale(26),marginBottom:scale(20)}}>Help</Text>
                    <Text style={{alignSelf:"center",fontSize:scale(18),marginBottom:scale(20)}}>NumberOne AI, Inc. takes customer support very seriously. If you have a question, please email us at shared@numberone.ai.</Text>
                    <Button 
                        TouchableComponent={TouchableOpacity}
                        buttonStyle={{backgroundColor:"grey",width:scale(120), height:scale(52),borderRadius:scale(100),elevation:scale(200),alignItems:"center",justifyContent:'center',
                        shadowColor:"#000",shadowOffset:{width:scale(0),height:scale(2)},
                            shadowOpacity:0.1,shadowRadius:scale(2) ,elevation:scale(2),alignSelf:"center"}}
                            onPress={()=>{setHelpMessageVisible(false)}}
                                title="OK"
                                titleStyle={{color:"black"}}
                                />
                </View>
            </Overlay>
        )
    }
  
    const toggleOverlayHelpMessage = () => {
        setHelpMessageVisible(false);
      };
      function TrendsMenu(){
        return(
          <View style={{flexWrap:"wrap",flexDirection:"row",justifyContent:"center",height:"45%"}}>
          {
              dashboardSettingsList.map((setting,index,userSettingsList)=>{
                  return(
                    
                         <View key={index} style={{
                          backgroundColor:setting.selected?setting.color:setting.defaultColor,
                          padding:scale(3),margin:scale(3),width:"20%",height:scale(45),justifyContent:"center",alignItems:"center",
                         }}> 
                              <Text style={{textAlign:"center",color:"white",fontSize:scale(11)}} allowFontScaling={true} adjustsFontSizeToFit={true} numberOfLines={3} maxFontSizeMultiplier={0}>
                          {setting.type}
                          </Text>
                         </View>
                     
                  )
              })
          }
      </View>
        )
    }
    function Stats(){
        return(
            <View style={{height:"72%",width:'90%',alignSelf:'center',marginTop:scale(5)}}>
              <View style={{flex:1,backgroundColor:'#00A1E0',}}>
                  <Text style={{fontSize:scale(24),color:'white',marginLeft:scale(10),textAlign:'center',fontWeight:'500',}}>PVC Count</Text>
                  <Text style={{fontSize:scale(24),alignSelf:'center',color:'white',marginTop:scale(20),fontWeight:'200'}}>{trendsDataManager.getPVCCount()}</Text>
              </View>
              <View style={{flex:1,backgroundColor:'#9C92B0',marginTop:'5%'}}>
                  <Text style={{fontSize:scale(24),color:'white',marginLeft:scale(10),textAlign:'center',fontWeight:'500'}}>Afib Count</Text>
                  <Text style={{fontSize:scale(24),alignSelf:'center',color:'white',marginTop:scale(20),fontWeight:'200'}}>{trendsDataManager.getAFIBCount()}</Text>
              </View>
            </View>
        )
    }
    return (

            <SafeAreaView style={{flex:1,backgroundColor:"#000000"}}>
           {userManager.getUserType() === "Patient"?<CentreAI/>:<CentreAIBack navigation={props.navigation}/>}
                <View style={{height:'15%'}}>
                <UsersControlMenu visible={visible} setVisible={setVisible} navigation={props.navigation} remoteUser={props.remoteUser} setHelpMessageVisible={setHelpMessageVisible}/>
                <Text style={{color:"#8DC9AA",fontSize:scale(24),justifyContent:"center",textAlign:"center",paddingTop:scale(20),marginBottom:scale(0)}}>Trends</Text>
                <Divider style={{height:2,marginLeft:scale(50),marginRight:scale(50)}}/>
            </View>
                <View style={{height:'80%'}}>
                <TrendsGraph/>

            </View>
                <NoInternetModal visible={props.hasInternet}/>
            </SafeAreaView>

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
})(MyPatientTrendsScreen)
