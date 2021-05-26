import React,{useEffect,useState} from 'react';
import { View, Text, Image,ScrollView,Dimensions,TouchableOpacity } from 'react-native';
import { Divider,Overlay,Button } from 'react-native-elements';
import {MainUserManagement} from "../../model/UserManagement/MainUserManagement"
import {store_user_information} from '../../redux/actions/UserDataStorageActions/actions'
import {RemoteUserManagement} from "../../model/UserManagement/RemoteUserManagement"
import {get_remote_user_data} from '../../redux/actions/RemoteUserData/actions'
import { update_internet_state } from '../../redux/actions/AppState/actions';
import NoInternetModal from '../../components/NoInternetModal';
import { LineChart, XAxis, YAxis } from 'react-native-svg-charts'
import {connect} from 'react-redux'
import {updateUserSettings} from '../../redux/actions/UserDataStorageActions/actions'
import NavigationOverlayMenu from '../../components/NavigationOverlayMenu'
import UsersControlMenu from '../../components/UsersControlMenu';
import CentreAI from '../../components/CentreAI';
import { scale } from 'react-native-size-matters';
import { SafeAreaView } from 'react-native';

function TrendsScreen(props)   {
    
    const [dashboardSettingsList,setDashboardSettings] = useState(props.userSettings)
    const [visible, setVisible] = useState(false);
    const [userManager,setUserManager] = useState(new MainUserManagement(props.userProfile))
    const [remoteUserManager,setRemoteUserManager] = useState(new RemoteUserManagement(props.remoteUser))
    const [noInternetConnection,setNoInternetConnection] = useState(!props.hasInternet)
    const [helpMessageVisible,setHelpMessageVisible] = useState(false)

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
    return (
        <View style={{flex:1,backgroundColor:"#000000"}}>

            <SafeAreaView style={{flex:1}}>
            <ScrollView showsHorizontalScrollIndicator={false} showsVerticalScrollIndicator={false}>
          
            
          <CentreAI/>
          
          <UsersControlMenu visible={visible} setVisible={setVisible} navigation={props.navigation} remoteUser={props.remoteUser} setHelpMessageVisible={setHelpMessageVisible}/>
          <HelpMessage />
          <View style={{flex:2.5,height:"4%",margin:scale(20)}}>
              <Text style={{color:"#8DC9AA",fontSize:scale(24),justifyContent:"center",textAlign:"center",marginTop:scale(-5),marginBottom:scale(20)}}>Trends (Coming Soon)</Text>
              <Divider style={{height:2,marginLeft:scale(50),marginRight:scale(50)}}/>
              <LineChart
                      style={{ flex: 1,height:scale(180)}}
                      data={data}
                      
                      contentInset={{ top: scale(10), bottom: scale(10) }}
                      
                  />
                  <XAxis
                      // style={{ paddingBottom:scale(10),backgroundColor:"blue"}}
                      data={data}
                      formatLabel={(value, index) => {
                          return Months[index]
                      }}
                      contentInset={{ left: scale(10), right: scale(10) }}
                      svg={{ height:scale(20),fontSize:scale(10.5),fill:"none",letterSpacing:scale(5),fontVariant:"small-caps",lengthAdjust:'spacing'}}
                  />
             </View>
             <View style={{flexWrap:"wrap",flexDirection:"row",justifyContent:"center"}}>
                      {
                          dashboardSettingsList.map((setting,index,userSettingsList)=>{
                              console.log("Updated User settings",dashboardSettingsList)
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
           
          </ScrollView>
          <NoInternetModal visible={props.hasInternet}/> 
            </SafeAreaView>

        </View>
    )
}
const mapStateToProps = (state)=>({
    userSettings :state.userDataStorageObject.userSettings,
    userProfile:state.userDataStorageObject.userProfile,
    remoteUser: state.remoteUserObject.currentRemoteUser,
    hasInternet: state.appStateObject.hasInternet
})
export default connect(mapStateToProps,{
    updateUserSettings,
    store_user_information,
    get_remote_user_data,
    update_internet_state,
})(TrendsScreen)
