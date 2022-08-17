import React,{useState} from 'react';
import { View, Text, Image,ScrollView,Dimensions,TouchableOpacity } from 'react-native';
import { Divider,Overlay,Button } from 'react-native-elements';
import {MainUserManagement} from "../../model/UserManagement/MainUserManagement"
import {store_user_information} from '../../redux/actions/UserDataStorageActions/actions'
import {RemoteUserManagement} from "../../model/UserManagement/RemoteUserManagement"
import {get_remote_user_data} from '../../redux/actions/RemoteUserData/actions'
import { update_internet_state } from '../../redux/actions/AppState/actions';
import NoInternetModal from '../../components/NoInternetModal';
import {connect} from 'react-redux'
import {updateUserSettings} from '../../redux/actions/UserDataStorageActions/actions'
import UsersControlMenu from '../../components/UsersControlMenu';
import CentreAI from '../../components/CentreAI';
import { scale } from 'react-native-size-matters';
import { SafeAreaView } from 'react-native';
import CentreAIBack from '../../components/CentreAIBack';
import TrendsGraph from '../../components/TrendsGraph';
import HelpMessage from '../../components/HelpMessage';

function TrendsScreen(props)   {

    const userManager= new MainUserManagement(props.userProfile)
    const remoteUserManager= new RemoteUserManagement(props.remoteUser)

    const [dashboardSettingsList,setDashboardSettings] = useState(props.userSettings)
    const [visible, setVisible] = useState(false);
    const [noInternetConnection,setNoInternetConnection] = useState(!props.hasInternet)
    const [helpMessageVisible,setHelpMessageVisible] = useState(false)



    // function HelpMessage(){
    //     return (
    //         <Overlay isVisible={helpMessageVisible} onBackdropPress={toggleOverlayHelpMessage} overlayStyle={{backgroundColor:"#D9D9D9"}}>
    //             <View style={{margin:scale(10)}}> 
    //                 <Text style={{alignSelf:"center",fontSize:scale(26),marginBottom:scale(20)}}>Help</Text>
    //                 <Text style={{alignSelf:"center",fontSize:scale(18),marginBottom:scale(20)}}>NumberOne AI, Inc. takes customer support very seriously. If you have a question, please email us at shared@numberone.ai.</Text>
    //                 <Button 
    //                     TouchableComponent={TouchableOpacity}
    //                     buttonStyle={{backgroundColor:"grey",width:scale(120), height:scale(52),borderRadius:scale(100),elevation:scale(200),alignItems:"center",justifyContent:'center',
    //                     shadowColor:"#000",shadowOffset:{width:scale(0),height:scale(2)},
    //                         shadowOpacity:0.1,shadowRadius:scale(2) ,elevation:scale(2),alignSelf:"center"}}
    //                         onPress={()=>{setHelpMessageVisible(false)}}
    //                             title="OK"
    //                             titleStyle={{color:"black"}}
    //                             />
    //             </View>
    //         </Overlay>
    //     )
    // }
  
    // const toggleOverlayHelpMessage = () => {
    //     setHelpMessageVisible(false);
    //   };

      function TrendsMenu(){
          return(
              <View style={{height:'100%'}}>
                   <View style={{flex:1,}}>
            <View style={{flex:1}}>
                <UsersControlMenu visible={visible} setVisible={setVisible} navigation={props.navigation} remoteUser={props.remoteUser} setHelpMessageVisible={setHelpMessageVisible}/>
                <Text style={{color:"#8DC9AA",fontSize:scale(24),justifyContent:"center",textAlign:"center",paddingTop:scale(20),marginBottom:scale(0)}}>Trends (Coming Soon)</Text>
                <Divider style={{height:2,marginLeft:scale(50),marginRight:scale(50)}}/>
            </View>
            <View style={{flex:2}}>
                <TrendsGraph/>

            </View>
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
                <View style={{height:'80%'}}><TrendsGraph/></View>
                <HelpMessage isVisible={helpMessageVisible} setIsVisible={setHelpMessageVisible}/>
                <NoInternetModal visible={props.hasInternet}/> 
        
        </SafeAreaView>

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