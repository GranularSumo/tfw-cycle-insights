terraform {
  required_version = ">= 1.11.0"
  backend "http" {}
  required_providers {
    openstack = {
      source  = "terraform-provider-openstack/openstack"
      version = "~> 1.35.0"
    }
  }
}

data "openstack_networking_floatingip_v2" "assign_ip" {
  address = var.predefined_floating_ip
}

resource "openstack_compute_secgroup_v2" "security_group" {
  name        = var.security_name
  description = var.security_description
  rule {
    from_port   = 22
    to_port     = 22
    ip_protocol = "tcp"
    cidr        = "0.0.0.0/0"
  }
}

resource "openstack_compute_instance_v2" "instance_1" {
  name            = var.name
  image_name      = var.image
  flavor_name     = var.flavor
  security_groups = [openstack_compute_secgroup_v2.security_group.name]
  key_pair        = var.keypair
  user_data       = file(var.init_script)
  network {
    name = var.network
  }
}
resource "openstack_compute_floatingip_associate_v2" "floating_ip_1" {
  floating_ip = data.openstack_networking_floatingip_v2.assign_ip.address
  instance_id = openstack_compute_instance_v2.instance_1.id
}

output "public_ip" {
  description = "Public IP address of the server"
  value       = data.openstack_networking_floatingip_v2.assign_ip.address
}


