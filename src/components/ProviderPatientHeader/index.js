import { View, Text } from 'react-native'
import React from 'react'
import { MyPatient } from '../../model/UserManagement/MyPatientProfile'
import { Header, Avatar } from 'react-native-elements'
import { connect } from 'react-redux'
import { updateMyPatientProfile } from '../../redux/ProviderRedux/Patient/actions/actions'
import { scale } from 'react-native-size-matters'
 
function Index({ props,title }) {
    const patient = new MyPatient(props.myPatientProfile)

    return (
        <View >
            <Header
                leftComponent={{ icon: 'arrow-back', color: 'white', onPress: () => props.navigation.goBack() }}
                centerComponent={{ text: `${title}`, style: { color: 'white', fontWeight: 'bold', fontSize: scale(18) } }}
                containerStyle={{ backgroundColor: 'black' }}
            />
            <View style={{ width: '60%', alignSelf: 'center', padding: '5%', }}>
                <Avatar
                    rounded
                    source={typeof patient.getProfilePicture() === "string" && patient.getProfilePicture().length > 0 ? { uri: "data:image/png;base64," + patient.getProfilePicture() } : require("../../assets/icons/dummy_profile_pic.png")}
                    containerStyle={{ alignSelf: 'center' }}
                    size='large'
                />
                <Text style={{ color: 'white', fontWeight: '900', fontSize: scale(18), paddingTop: '1%', textAlign: 'center' }}>{`${patient.getFirstName()}`} {`${patient.getLastName()}`}</Text>
                <Text style={{ color: 'white', fontSize: scale(16), textAlign: 'center' }}>{`${patient.getCountryName()},${patient.getZipcode()}`}</Text>
            </View>
        </View>
    )
}
const mapStateToProps = state => ({
    myPatientProfile: state.myPatientReducer.myPatientProfile
})

export default connect(mapStateToProps, {
    updateMyPatientProfile
})(Index)