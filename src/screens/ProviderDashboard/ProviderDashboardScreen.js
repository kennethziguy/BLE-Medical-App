import React,{useState,useEffect} from 'react'
import { View, Text,ScrollView,Image,TouchableOpacity,FlatList,BackHandler } from 'react-native'
import {Button,Avatar,ListItem,Overlay,Divider} from 'react-native-elements'
import {MainUserManagement} from "../../model/UserManagement/MainUserManagement"
import CompanySignatureComponent from '../../components/CompanySignatureComponent'
import {connect} from 'react-redux';
import {store_user_information} from '../../redux/actions/UserDataStorageActions/actions'
import {logout} from '../../apis/authentication/authentication'
import {get_invite_token} from '../../apis/authentication/authentication'
import {update_auth_state} from '../../redux/actions/AuthActions/authActions'
import {get_remote_user_data} from '../../redux/actions/RemoteUserData/actions'
import CentreAI from '../../components/CentreAI'
import UsersControlMenu from '../../components/UsersControlMenu';
import { update_internet_state } from '../../redux/actions/AppState/actions';
import NoInternetModal from '../../components/NoInternetModal';
import {get_profile_img} from '../../apis/userprofile/Profile'

function ProviderDashboardScreen(props) {
    
    const [userManager,setUserManager] = useState(new MainUserManagement(props.userProfile))
    const [visible, setVisible] = useState(false);
    const [noInternetConnection,setNoInternetConnection] = useState(!props.hasInternet)
    const toggleOverlay = () => {
      setVisible(!visible);
    };
    useEffect(()=>{
      // get_profile_img(props.token)
      get_profile_img(props.token)
    },[props.navigation])

    function renderElement({item,i}){
       return(
                <ListItem  key={i} bottomDivider containerStyle={{margin:5,backgroundColor:"#DBE2E9"}}
                onPress={()=>{
                    console.log("Item",item)
                    props.navigation.navigate("DashboardScreens")
                    get_remote_user_data(item)

                }}> 
                    <Avatar source={item.profile_picture} rounded={true} size='medium' />
                    <ListItem.Content>
                    <ListItem.Title>{item.first_name + " " + item.last_name}</ListItem.Title>
                    <ListItem.Subtitle>{item.location}</ListItem.Subtitle>
                    </ListItem.Content>
                </ListItem>
       )
    }

    const list = [
        {
          first_name: 'Stuart',
          last_name:'McClure',
          profile_picture: require("../../assets/icons/stuart.png"),
          location: 'Newport Beach,CA'
        },
        {
            first_name: 'Jilian',
            last_name:'Moore',
            profile_picture: require("../../assets/icons/Ellipse6.png"),
            location: 'Huntingtone Beach,CA'
          },
          {
            first_name: 'Jim',
            last_name:'Beam',
            profile_picture: require("../../assets/icons/Ellipse7.png"),
            location: 'Los Angeles,CA'
          },
          {
            first_name: 'Jack',
            last_name:'Daniels',
            profile_picture: require("../../assets/icons/Ellipse8.png"),
            location: 'Seal Beach,CA'
          },
         
                 
      ]
    return (
        <View style={{flex:1,backgroundColor:"#000000"}}> 
         <CentreAI />
                <UsersControlMenu  visible={visible} setVisible={setVisible} navigation={props.navigation} remoteUser={props.remoteUser}/>
        <View style={{flex:6}}>   
                <Text style={{alignSelf:"center",color:"#CCFFE5",fontSize:18}}>Dr. {userManager.getSignedUser_firstName() + " " + userManager.getSignedUser_last_name()}</Text>
               <View style={{margin:10,flex:2}}>
                <FlatList
                        data={list}
                        renderItem={renderElement}
                        showsVerticalScrollIndicator={false}
                        showsHorizontalScrollIndicator={false}
                        
                    />
               </View>
        </View>
            
      
            <Button 
                TouchableComponent={TouchableOpacity}
                buttonStyle={{backgroundColor:"#8DC9AA",width:311, height:52,borderRadius:100,elevation:200,alignItems:"center",justifyContent:'center',
                shadowColor:"#000",shadowOffset:{width:0,height:2},
                shadowOpacity:0.1,shadowRadius:2 ,elevation:2,alignSelf:"center"}}
                title="Logout"
                titleStyle={{color:"black"}}
                onPress={()=>{
                        logout({session_token:props.token})
                }}/>
                
                <CompanySignatureComponent />
                <NoInternetModal visible={props.hasInternet}/> 
     
    </View>
    )
}

const mapStateToProps = state=>({
    userProfile:state.userDataStorageObject.userProfile,
    token: state.authRespObject.token,
    hasInternet: state.appStateObject.hasInternet,
    profilePicture:state.userDataStorageObject.profilePicture,
})
export default connect(mapStateToProps,{
  store_user_information,
  update_internet_state,
  update_auth_state})(ProviderDashboardScreen)