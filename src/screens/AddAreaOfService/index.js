import React,{useState} from 'react'
import { View, Dimensions,SafeAreaView,Text,TouchableOpacity } from 'react-native'
import {  Fab ,Slide,Box, Center, Stack, KeyboardAvoidingView, } from 'native-base';
import {Icon,Input,Button} from 'react-native-elements'
import { scale } from 'react-native-size-matters';
import {connect} from 'react-redux'
import {MainUserManagement} from "../../model/UserManagement/MainUserManagement"
import { add_area_of_service,list_area_of_service, remove_area_of_service } from '../../apis/centreProvider/CentreProvider';
import {store_user_information,store_profile_picture} from '../../redux/actions/UserDataStorageActions/actions';
import {update_auth_state} from "../../redux/actions/AuthActions/authActions"
import AddPostalCode from './components/AddPostalCode';
import {AreaOfService} from '../../model/Utils/AreaOfService'
import CountryAreaOfServiceList from './components/CountryAreaOfServiceList';
import SelectAreaOfCurrentService from './components/SelectAreaOfCurrentService';
import { ProviderAreaOfService } from './containers/addAreaOfService';
import CentreAIBack from '../../components/CentreAIBack'


 function index(props) {
    const userManager = new MainUserManagement(props.userProfile)
    const [openModal,setOpenModal] = useState(ProviderAreaOfService.providerHasAreaOfServices() === false)
    const [showFAB, setShowFAB] = useState(true)
    const [showPostalCode, setShowPostalCode] = useState(false);
    


    const openPostalCodeArea= () => {
        setShowPostalCode(true)
        setShowFAB(false)
    }

    const closePostalCodeArea= ()=>{
        setShowPostalCode(false)
        setShowFAB(true)

    }


    
 
    return (
        <SafeAreaView style={{flex:1,backgroundColor:"black"}}>
          {showPostalCode === false?<CentreAIBack navigation={props.navigation}/>:<></>}
              <CountryAreaOfServiceList style={{flex:1}} setOpenModal={setOpenModal} openModal={openModal} showPostalCode={showPostalCode} />
                 <AddPostalCode showPostalCode={showPostalCode} token={props.token}/>
                 <SelectAreaOfCurrentService openModal={openModal} setOpenModal={setOpenModal}/>
               {showFAB === true?
                <Fab
                placement="bottom-right"
                colorScheme="black"
                backgroundColor="#FF5D5C"
                size="lg"
                icon={<Icon name="add" type="MaterialIcons" solid={true} size={scale(30)} color="white"/>}
                onPress={() => openPostalCodeArea()}
                />: <Fab
                placement="bottom-right"
                colorScheme="black"
                backgroundColor="#FF5D5C"
                size="lg"
                icon={<Icon name="cancel" type="MaterialIcons" solid={true} size={scale(30)} color="white"/>}
                onPress={() => closePostalCodeArea()}
                />}
        </SafeAreaView>
    )
}

const styles = {
    top: {
      marginBottom: "auto",
      marginTop: 0,
    },
    bottom: {
      marginBottom: 0,
      marginTop: "auto",
    },
    left: {
      marginLeft: 0,
      marginRight: "auto",
    },
    right: {
      marginLeft: "auto",
      marginRight: 0,
    },
    center: {},
  }
  

  const mapStateToProps = state=>({
    userProfile:state.userDataStorageObject.userProfile,
    userSettings:state.userDataStorageObject.userSettings,
    token: state.authRespObject.token,
    profilePicture: state.userDataStorageObject.profilePicture,
})
export default connect(mapStateToProps,{
    store_user_information,
    update_auth_state,
})(index)