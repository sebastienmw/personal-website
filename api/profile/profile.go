package profile

type Profile struct {
	Name string
}

func GetProfile() Profile {
	return Profile{"Seb"}
}
